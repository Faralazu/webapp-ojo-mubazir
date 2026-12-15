import type { LocationHub, MissionStop } from '../types/domain';
import { estimateTravelMinutes, haversineKm } from './geoUtils';

export interface RouteOptimizationResult {
  orderedPickupHubs: LocationHub[];
  rawDistanceKm: number;
  optimizedDistanceKm: number;
  savedPercent: number;
  estimatedMinutes: number;
  bbmAllowanceIdr: number;
}

function calcTourDistanceKm(pickups: LocationHub[], targetHub: LocationHub): number {
  if (pickups.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < pickups.length - 1; i++) {
    total += haversineKm(pickups[i], pickups[i + 1]);
  }
  total += haversineKm(pickups[pickups.length - 1], targetHub);
  return Number(total.toFixed(2));
}

function nearestNeighborOrder(pickups: LocationHub[], targetHub: LocationHub): LocationHub[] {
  if (pickups.length <= 1) return [...pickups];

  // Mulai dari titik jemput paling jauh dari target sehingga perjalanan berakhir tepat di posko
  let startIdx = 0;
  let maxDist = -1;
  for (let i = 0; i < pickups.length; i++) {
    const d = haversineKm(pickups[i], targetHub);
    if (d > maxDist) {
      maxDist = d;
      startIdx = i;
    }
  }

  const remaining = [...pickups];
  const ordered: LocationHub[] = [remaining.splice(startIdx, 1)[0]];

  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(current, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }

  return ordered;
}

function twoOptImprove(initial: LocationHub[], targetHub: LocationHub): LocationHub[] {
  if (initial.length <= 2) return [...initial];
  let best = [...initial];
  let bestDist = calcTourDistanceKm(best, targetHub);
  let improved = true;

  while (improved) {
    improved = false;
    for (let i = 0; i < best.length - 1; i++) {
      for (let k = i + 1; k < best.length; k++) {
        const candidate = [
          ...best.slice(0, i),
          ...best.slice(i, k + 1).reverse(),
          ...best.slice(k + 1)
        ];
        const candidateDist = calcTourDistanceKm(candidate, targetHub);
        if (candidateDist + 0.01 < bestDist) {
          best = candidate;
          bestDist = candidateDist;
          improved = true;
        }
      }
    }
  }

  return best;
}

/**
 * Optimasi rute kurir multi-stop (Nearest-Neighbor + 2-Opt Local Search)
 * yang menjamin jarak akhir selalu <= jarak urutan mentah dan berakhir di posko tujuan.
 */
export function optimizeCourierRoute(
  pickupHubs: LocationHub[],
  targetHub: LocationHub
): RouteOptimizationResult {
  const uniquePickups: LocationHub[] = [];
  const seen = new Set<string>();
  for (const h of pickupHubs) {
    if (!seen.has(h.id)) {
      seen.add(h.id);
      uniquePickups.push(h);
    }
  }

  if (uniquePickups.length === 0) {
    return {
      orderedPickupHubs: [],
      rawDistanceKm: 0,
      optimizedDistanceKm: 0,
      savedPercent: 0,
      estimatedMinutes: 0,
      bbmAllowanceIdr: 5000
    };
  }

  const rawDistanceKm = calcTourDistanceKm(uniquePickups, targetHub);
  const nn = nearestNeighborOrder(uniquePickups, targetHub);
  const optimizedPickups = twoOptImprove(nn, targetHub);
  const optCandidateDist = calcTourDistanceKm(optimizedPickups, targetHub);

  // Jaminan deterministik: jika urutan asli lebih singkat atau sama, pertahankan yang terpendek
  const useOriginal = rawDistanceKm <= optCandidateDist;
  const finalPickups = useOriginal ? uniquePickups : optimizedPickups;
  const optimizedDistanceKm = useOriginal ? rawDistanceKm : optCandidateDist;

  const savedPercent =
    rawDistanceKm > 0
      ? Math.max(0, Math.round(((rawDistanceKm - optimizedDistanceKm) / rawDistanceKm) * 100))
      : 0;

  const estimatedMinutes = estimateTravelMinutes(optimizedDistanceKm, finalPickups.length);
  const bbmRaw = Math.round(optimizedDistanceKm * 2000);
  const bbmAllowanceIdr = Math.min(15000, Math.max(5000, bbmRaw));

  return {
    orderedPickupHubs: finalPickups,
    rawDistanceKm,
    optimizedDistanceKm,
    savedPercent,
    estimatedMinutes,
    bbmAllowanceIdr
  };
}

export function reorderStopsByOptimizedHubs(
  stops: MissionStop[],
  orderedHubs: LocationHub[]
): MissionStop[] {
  const stopMap = new Map(stops.map((s) => [s.hubId, s]));
  return orderedHubs
    .map((h) => stopMap.get(h.id))
    .filter((s): s is MissionStop => Boolean(s));
}
