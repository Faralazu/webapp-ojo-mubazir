import type {
  LocationHub,
  MissionStop,
  PantryFocus,
  PantryRequest,
  RescueMission,
  SurplusBatch
} from '../types/domain';
import { estimateTravelMinutes, haversineKm } from './geoUtils';
import { optimizeCourierRoute, reorderStopsByOptimizedHubs } from './routeOptimizer';
import { computeUrgencyHeapKey, UrgencyMinHeap } from './urgencyHeap';

const NUTRITION_MATCH_MATRIX: Record<PantryFocus, Record<SurplusBatch['category'], number>> = {
  balita_stunting: {
    protein_pack: 1.0,
    cooked_meal: 0.85,
    produce: 0.72,
    bakery: 0.45
  },
  siaga_banjir: {
    cooked_meal: 1.0,
    bakery: 0.88,
    protein_pack: 0.82,
    produce: 0.4
  },
  lansia_dhuafa: {
    cooked_meal: 0.96,
    protein_pack: 0.9,
    produce: 0.78,
    bakery: 0.68
  }
};

interface MatchedCandidate {
  batch: SurplusBatch;
  donorHub: LocationHub;
  targetHub: LocationHub;
  targetFocus: PantryFocus;
  score: number;
}

/**
 * Mencocokkan batch donasi tersedia ke Posko/Panti Sidoarjo menggunakan:
 * 1. UrgencyMinHeap (prioritas TTL & risiko pangan)
 * 2. Syarat keras ETA < TTL - 10 menit
 * 3. Skor berbobot (Urgensi Posko + Kecocokan Gizi + Jarak)
 * 4. Pengelompokan hingga 3 titik jemput per rute + 2-Opt Routing
 */
export function matchBatchesToPantries(
  batches: SurplusBatch[],
  requests: PantryRequest[],
  hubsMap: Record<string, LocationHub>,
  now: number
): RescueMission[] {
  const pantryHubs = Object.values(hubsMap).filter(
    (h) => h.kind === 'pantry' || h.kind === 'flood_post'
  );
  if (pantryHubs.length === 0) return [];

  const activeRequests = requests.filter((r) => !r.fulfilled);
  const requestByHub = new Map<string, PantryRequest>();
  for (const req of activeRequests) {
    const existing = requestByHub.get(req.hubId);
    if (!existing || req.urgencyLevel > existing.urgencyLevel) {
      requestByHub.set(req.hubId, req);
    }
  }

  // 1. Masukkan seluruh batch donasi layak ke UrgencyMinHeap
  const heap = new UrgencyMinHeap<SurplusBatch>();
  for (const b of batches) {
    const remainingMinutes = (b.expiresAt - now) / 60_000;
    if (b.channel === 'donation' && b.status === 'available' && b.portionsLeft > 0 && remainingMinutes >= 15) {
      heap.push(computeUrgencyHeapKey(b, now), b);
    }
  }

  const groupedByTarget = new Map<string, MatchedCandidate[]>();

  // 2. Proses satu per satu dari paling mendesak (Min-Heap pop)
  while (heap.size > 0) {
    const item = heap.pop();
    if (!item) break;
    const batch = item.value;
    const donorHub = hubsMap[batch.hubId];
    if (!donorHub) continue;

    const remainingMinutes = (batch.expiresAt - now) / 60_000;
    let bestTarget: { hub: LocationHub; focus: PantryFocus; score: number } | null = null;

    for (const pantry of pantryHubs) {
      const distKm = haversineKm(donorHub, pantry);
      const etaMinutes = estimateTravelMinutes(distKm, 1);

      // Syarat keras keamanan pangan: kurir harus tiba minimal 10 menit sebelum basi
      if (etaMinutes >= remainingMinutes - 10) {
        continue;
      }

      const req = requestByHub.get(pantry.id);
      const urgencyScore = req ? req.urgencyLevel / 3 : 0.35;
      const focus: PantryFocus = req?.priorityNeed ?? pantry.focusTag ?? 'siaga_banjir';
      const nutritionScore = NUTRITION_MATCH_MATRIX[focus][batch.category];
      const proximityScore = Math.max(0, 1 - distKm / 18);

      const totalScore = 40 * urgencyScore + 35 * nutritionScore + 25 * proximityScore;

      if (!bestTarget || totalScore > bestTarget.score) {
        bestTarget = { hub: pantry, focus, score: totalScore };
      }
    }

    if (bestTarget) {
      const list = groupedByTarget.get(bestTarget.hub.id) ?? [];
      list.push({
        batch,
        donorHub,
        targetHub: bestTarget.hub,
        targetFocus: bestTarget.focus,
        score: bestTarget.score
      });
      groupedByTarget.set(bestTarget.hub.id, list);
    }
  }

  // 3. Kelompokkan maksimal 3 batch terdekat per misi dan optimasi rute 2-Opt
  const generatedMissions: RescueMission[] = [];
  for (const [targetHubId, candidates] of groupedByTarget.entries()) {
    const targetHub = hubsMap[targetHubId];
    if (!targetHub) continue;

    // Pecah per maksimal 3 batch per kurir agar muatan motor/sepeda tetap realistis
    for (let i = 0; i < candidates.length; i += 3) {
      const chunk = candidates.slice(i, i + 3);
      const stopMap = new Map<string, MissionStop>();

      for (const c of chunk) {
        const existingStop = stopMap.get(c.donorHub.id);
        if (existingStop) {
          existingStop.batchIds.push(c.batch.id);
          existingStop.portions += c.batch.portionsLeft;
          existingStop.weightKg = Number((existingStop.weightKg + c.batch.weightKg).toFixed(1));
          existingStop.hasVolunteerBonus =
            existingStop.hasVolunteerBonus || c.batch.volunteerBonusPortion;
        } else {
          stopMap.set(c.donorHub.id, {
            hubId: c.donorHub.id,
            hubName: c.donorHub.name,
            district: c.donorHub.district,
            lat: c.donorHub.lat,
            lng: c.donorHub.lng,
            batchIds: [c.batch.id],
            portions: c.batch.portionsLeft,
            weightKg: c.batch.weightKg,
            hasVolunteerBonus: c.batch.volunteerBonusPortion
          });
        }
      }

      const rawStops = Array.from(stopMap.values());
      const pickupHubs = rawStops
        .map((s) => hubsMap[s.hubId])
        .filter((h): h is LocationHub => Boolean(h));

      const routeResult = optimizeCourierRoute(pickupHubs, targetHub);
      const orderedStops = reorderStopsByOptimizedHubs(rawStops, routeResult.orderedPickupHubs);
      const batchIds = chunk.map((c) => c.batch.id);
      const totalWeightKg = Number(
        chunk.reduce((acc, c) => acc + c.batch.weightKg, 0).toFixed(1)
      );
      const totalPortions = chunk.reduce((acc, c) => acc + c.batch.portionsLeft, 0);
      const tightestExpiresAt = Math.min(...chunk.map((c) => c.batch.expiresAt));

      generatedMissions.push({
        id: `mission-${targetHub.id.replace('hub-', '')}-${batchIds[0].slice(-6)}`,
        stops: orderedStops,
        batchIds,
        targetHubId: targetHub.id,
        targetHubName: targetHub.name,
        targetDistrict: targetHub.district,
        targetLat: targetHub.lat,
        targetLng: targetHub.lng,
        targetFocus: chunk[0].targetFocus,
        assignedVolunteerId: null,
        assignedVolunteerName: null,
        status: 'open',
        rawDistanceKm: routeResult.rawDistanceKm,
        optimizedDistanceKm: routeResult.optimizedDistanceKm,
        savedPercent: routeResult.savedPercent,
        estimatedMinutes: routeResult.estimatedMinutes,
        totalWeightKg,
        totalPortions,
        bbmAllowanceIdr: routeResult.bbmAllowanceIdr,
        pointsReward: Math.max(10, Math.round(totalWeightKg * 10)),
        tightestExpiresAt,
        createdAt: now,
        acceptedAt: null,
        pickedUpAt: null,
        deliveredAt: null
      });
    }
  }

  return generatedMissions.sort((a, b) => a.tightestExpiresAt - b.tightestExpiresAt);
}
