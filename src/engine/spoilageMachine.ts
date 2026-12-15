import type { LumbungSnapshot } from '../types/domain';

/**
 * Mengevaluasi batas waktu kedaluwarsa (TTL) secara deterministik:
 * - Batch 'available' atau 'assigned' yang sudah melewati expiresAt -> 'expired'
 * - Misi 'open' atau 'accepted' (belum dijemput kurir) yang batch utamanya expired -> 'expired'
 * - Batch/misi yang sudah 'in_transit' / 'picked_up' atau 'delivered' tidak disentuh.
 */
export function reconcileSpoilage(snapshot: LumbungSnapshot, now: number): {
  snapshot: LumbungSnapshot;
  changed: boolean;
} {
  let changed = false;
  const nextBatches = { ...snapshot.batches };
  const nextMissions = { ...snapshot.missions };

  for (const [id, batch] of Object.entries(nextBatches)) {
    if (
      (batch.status === 'available' || batch.status === 'assigned') &&
      batch.expiresAt <= now
    ) {
      nextBatches[id] = { ...batch, status: 'expired' };
      changed = true;
    }
  }

  for (const [id, mission] of Object.entries(nextMissions)) {
    if (mission.status === 'open' || mission.status === 'accepted') {
      const anyExpired = mission.batchIds.some(
        (bId) => nextBatches[bId]?.status === 'expired'
      );
      if (anyExpired || mission.tightestExpiresAt <= now) {
        nextMissions[id] = { ...mission, status: 'expired' };
        for (const bId of mission.batchIds) {
          if (nextBatches[bId] && nextBatches[bId].status === 'assigned') {
            nextBatches[bId] = {
              ...nextBatches[bId],
              status: nextBatches[bId].expiresAt <= now ? 'expired' : 'available'
            };
          }
        }
        changed = true;
      }
    }
  }

  if (!changed) {
    return { snapshot, changed: false };
  }

  return {
    changed: true,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      batches: nextBatches,
      missions: nextMissions
    }
  };
}
