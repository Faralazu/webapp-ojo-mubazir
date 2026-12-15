import { describe, expect, it } from 'vitest';
import { createInitialSeed } from '../src/data/initialSeed';
import { SIDOARJO_HUBS_MAP } from '../src/data/sidoarjoHubs';
import { matchBatchesToPantries } from '../src/engine/bipartiteMatcher';
import { optimizeCourierRoute } from '../src/engine/routeOptimizer';
import { reconcileSpoilage } from '../src/engine/spoilageMachine';
import { computeUrgencyHeapKey, UrgencyMinHeap } from '../src/engine/urgencyHeap';
import { replenishExpiredSeedBatches } from '../src/services/dispatchRepository';
import type { LumbungSnapshot, PantryRequest, SurplusBatch } from '../src/types/domain';

const NOW = 1_765_700_000_000;

function makeBatch(overrides: Partial<SurplusBatch>): SurplusBatch {
  return {
    id: 'b-1',
    donorName: 'Warung Test',
    hubId: 'hub-larangan',
    channel: 'donation',
    category: 'cooked_meal',
    title: 'Nasi Lauk Test',
    portionsTotal: 20,
    portionsLeft: 20,
    weightKg: 8.4,
    proteinGrams: 360,
    calories: 11200,
    co2PreventedKg: 21,
    originalPrice: 0,
    thriftPrice: 0,
    createdAt: NOW - 600_000,
    expiresAt: NOW + 60 * 60_000,
    volunteerBonusPortion: false,
    status: 'available',
    ...overrides
  };
}

describe('UrgencyMinHeap', () => {
  it('selalu mengeluarkan batch dengan key paling mendesak (TTL pendek + risiko tinggi)', () => {
    const heap = new UrgencyMinHeap<SurplusBatch>();
    const produceLong = makeBatch({
      id: 'b-produce',
      category: 'produce',
      expiresAt: NOW + 180 * 60_000
    });
    const cookedUrgent = makeBatch({
      id: 'b-cooked-urgent',
      category: 'cooked_meal',
      expiresAt: NOW + 35 * 60_000
    });
    const bakeryMedium = makeBatch({
      id: 'b-bakery',
      category: 'bakery',
      expiresAt: NOW + 90 * 60_000
    });

    heap.push(computeUrgencyHeapKey(produceLong, NOW), produceLong);
    heap.push(computeUrgencyHeapKey(cookedUrgent, NOW), cookedUrgent);
    heap.push(computeUrgencyHeapKey(bakeryMedium, NOW), bakeryMedium);

    expect(heap.pop()?.value.id).toBe('b-cooked-urgent');
    expect(heap.pop()?.value.id).toBe('b-bakery');
    expect(heap.pop()?.value.id).toBe('b-produce');
    expect(heap.size).toBe(0);
  });
});

describe('matchBatchesToPantries (Urgency-Weighted Bipartite Matching)', () => {
  it('menolak batch yang sisa TTL-nya lebih singkat dari estimasi antar + buffer 10 menit', () => {
    const tooTightBatch = makeBatch({
      id: 'b-tight',
      hubId: 'hub-krian', // Jauh ke Tanggulangin/Candi
      expiresAt: NOW + 18 * 60_000
    });
    const safeBatch = makeBatch({
      id: 'b-safe',
      hubId: 'hub-porong',
      expiresAt: NOW + 90 * 60_000
    });
    const req: PantryRequest = {
      id: 'req-1',
      hubId: 'hub-posko-kedungbanteng',
      priorityNeed: 'siaga_banjir',
      portionsNeeded: 40,
      urgencyLevel: 3,
      note: 'Siaga banjir',
      createdAt: NOW,
      fulfilled: false
    };

    const missions = matchBatchesToPantries(
      [tooTightBatch, safeBatch],
      [req],
      SIDOARJO_HUBS_MAP,
      NOW
    );

    const allAssignedIds = missions.flatMap((m) => m.batchIds);
    expect(allAssignedIds).not.toContain('b-tight');
    expect(allAssignedIds).toContain('b-safe');
  });

  it('memprioritaskan kecocokan gizi balita untuk batch protein tinggi', () => {
    const proteinBatch = makeBatch({
      id: 'b-protein',
      hubId: 'hub-gading-fajar',
      category: 'protein_pack',
      proteinGrams: 960,
      expiresAt: NOW + 120 * 60_000
    });
    const balitaReq: PantryRequest = {
      id: 'req-candi',
      hubId: 'hub-posko-candi',
      priorityNeed: 'balita_stunting',
      portionsNeeded: 40,
      urgencyLevel: 3,
      note: 'Posyandu balita',
      createdAt: NOW,
      fulfilled: false
    };

    const missions = matchBatchesToPantries(
      [proteinBatch],
      [balitaReq],
      SIDOARJO_HUBS_MAP,
      NOW
    );

    expect(missions.length).toBe(1);
    expect(missions[0].targetHubId).toBe('hub-posko-candi');
  });
});

describe('optimizeCourierRoute (Nearest-Neighbor + 2-Opt)', () => {
  it('menghasilkan jarak teroptimasi <= jarak urutan mentah dan uang saku BBM dalam rentang 5000..15000', () => {
    const pickups = [
      SIDOARJO_HUBS_MAP['hub-porong'],
      SIDOARJO_HUBS_MAP['hub-waru'],
      SIDOARJO_HUBS_MAP['hub-larangan'],
      SIDOARJO_HUBS_MAP['hub-gedangan']
    ];
    const target = SIDOARJO_HUBS_MAP['hub-posko-kedungbanteng'];

    const res = optimizeCourierRoute(pickups, target);
    expect(res.orderedPickupHubs.length).toBe(4);
    expect(res.optimizedDistanceKm).toBeLessThanOrEqual(res.rawDistanceKm);
    expect(res.bbmAllowanceIdr).toBeGreaterThanOrEqual(5000);
    expect(res.bbmAllowanceIdr).toBeLessThanOrEqual(15000);
  });
});

describe('reconcileSpoilage', () => {
  it('mengubah batch available yang lewat TTL menjadi expired tetapi menjaga batch in_transit', () => {
    const snap: LumbungSnapshot = {
      version: 1,
      updatedAt: NOW,
      batches: {
        'b-exp': makeBatch({ id: 'b-exp', status: 'available', expiresAt: NOW - 1000 }),
        'b-transit': makeBatch({ id: 'b-transit', status: 'in_transit', expiresAt: NOW - 1000 })
      },
      volunteers: {},
      missions: {},
      pantryRequests: {},
      thriftOrders: {},
      csrPledges: {},
      impactStats: {
        totalSavedKg: 0,
        totalPortions: 0,
        totalCo2PreventedKg: 0,
        totalProteinGrams: 0,
        bbmFundPoolIdr: 0,
        missionsCompleted: 0
      }
    };

    const res = reconcileSpoilage(snap, NOW);
    expect(res.changed).toBe(true);
    expect(res.snapshot.batches['b-exp'].status).toBe('expired');
    expect(res.snapshot.batches['b-transit'].status).toBe('in_transit');
  });
});

describe('replenishExpiredSeedBatches', () => {
  it('menyegarkan batch contoh yang kedaluwarsa sambil menjaga batch buatan pengguna dan pesanan tetap utuh', () => {
    const t0 = NOW;
    const oldSeed = createInitialSeed(t0);
    const twoHoursLater = t0 + 120 * 60_000;
    const spoiled = reconcileSpoilage(oldSeed, twoHoursLater);

    const userBatch = makeBatch({
      id: 'batch-user-custom',
      title: 'Kue Basah Buatan Warga',
      channel: 'thrift',
      expiresAt: twoHoursLater + 90 * 60_000
    });

    const withUserData: LumbungSnapshot = {
      ...spoiled.snapshot,
      batches: {
        ...spoiled.snapshot.batches,
        [userBatch.id]: userBatch
      },
      thriftOrders: {
        'ord-user-1': {
          id: 'ord-user-1',
          batchId: userBatch.id,
          batchTitle: userBatch.title,
          hubId: userBatch.hubId,
          hubName: 'Pasar Larangan',
          buyerName: 'Siti',
          portions: 2,
          totalPaidIdr: 10000,
          merchantShareIdr: 8800,
          platformFeeIdr: 1200,
          pickupCode: 'LD-1234',
          status: 'reserved',
          createdAt: twoHoursLater - 60_000
        }
      }
    };

    const res = replenishExpiredSeedBatches(
      withUserData,
      createInitialSeed(twoHoursLater),
      twoHoursLater
    );

    expect(res.changed).toBe(true);
    const activeSeeds = Object.values(res.snapshot.batches).filter(
      (b) => b.id.startsWith('batch-seed-') && b.status === 'available'
    );
    expect(activeSeeds.length).toBe(10);
    expect(res.snapshot.batches[userBatch.id].title).toBe('Kue Basah Buatan Warga');
    expect(res.snapshot.thriftOrders['ord-user-1'].pickupCode).toBe('LD-1234');
    expect(Object.values(res.snapshot.missions).some((m) => m.status === 'open')).toBe(true);
  });
});
