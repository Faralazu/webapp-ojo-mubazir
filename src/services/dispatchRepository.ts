import { SIDOARJO_HUBS_MAP } from '../data/sidoarjoHubs';
import { matchBatchesToPantries } from '../engine/bipartiteMatcher';
import { estimateBatchMetrics } from '../engine/nutritionEstimator';
import {
  claimThriftSchema,
  createSurplusBatchSchema,
  pledgeCsrSchema,
  registerVolunteerSchema,
  submitPantryRequestSchema
} from '../schemas/domainSchemas';
import type {
  ActionResult,
  CsrPledge,
  LumbungSnapshot,
  MissionStatus,
  PantryRequest,
  RescueMission,
  SurplusBatch,
  ThriftOrder,
  VolunteerProfile,
  VolunteerVoucher
} from '../types/domain';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function makePickupCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `LD-${num}`;
}

/**
 * Menjalankan mesin pencocokan & optimasi rute 2-Opt ulang pada batch donasi yang masih terbuka,
 * sambil mempertahankan misi yang sudah diambil ('accepted' / 'picked_up' / 'delivered').
 */
export function runAutoDispatch(snapshot: LumbungSnapshot, now: number): LumbungSnapshot {
  const preservedMissions: Record<string, RescueMission> = {};
  const lockedBatchIds = new Set<string>();

  for (const [id, mission] of Object.entries(snapshot.missions)) {
    if (mission.status === 'accepted' || mission.status === 'picked_up' || mission.status === 'delivered') {
      preservedMissions[id] = mission;
      for (const bId of mission.batchIds) {
        lockedBatchIds.add(bId);
      }
    }
  }

  const candidateBatches = Object.values(snapshot.batches).filter(
    (b) => !lockedBatchIds.has(b.id)
  );
  const requests = Object.values(snapshot.pantryRequests);
  const newOpenMissions = matchBatchesToPantries(
    candidateBatches,
    requests,
    SIDOARJO_HUBS_MAP,
    now
  );

  for (const m of newOpenMissions) {
    preservedMissions[m.id] = m;
  }

  return {
    ...snapshot,
    updatedAt: now,
    missions: preservedMissions
  };
}

export function createSurplusBatch(
  snapshot: LumbungSnapshot,
  rawInput: unknown,
  now: number
): ActionResult<SurplusBatch> {
  const parsed = createSurplusBatchSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      message: parsed.error.issues[0]?.message ?? 'Periksa kembali isian formulir.',
      fieldErrors
    };
  }

  const input = parsed.data;
  const metrics = estimateBatchMetrics(input.category, input.portions, input.originalPrice);

  const batch: SurplusBatch = {
    id: makeId('batch'),
    donorName: input.donorName,
    hubId: input.hubId,
    channel: input.channel,
    category: input.category,
    title: input.title,
    portionsTotal: input.portions,
    portionsLeft: input.portions,
    weightKg: metrics.weightKg,
    proteinGrams: metrics.proteinGrams,
    calories: metrics.calories,
    co2PreventedKg: metrics.co2PreventedKg,
    originalPrice: input.channel === 'thrift' ? input.originalPrice : 0,
    thriftPrice: input.channel === 'thrift' ? metrics.thriftPrice : 0,
    createdAt: now,
    expiresAt: now + input.ttlMinutes * 60_000,
    volunteerBonusPortion: input.volunteerBonusPortion,
    status: 'available',
    ...(input.imageUrl ? { imageUrl: input.imageUrl } : {})
  };

  let nextSnapshot: LumbungSnapshot = {
    ...snapshot,
    updatedAt: now,
    batches: {
      ...snapshot.batches,
      [batch.id]: batch
    }
  };

  if (batch.channel === 'donation') {
    nextSnapshot = runAutoDispatch(nextSnapshot, now);
  }

  return { ok: true, data: batch, snapshot: nextSnapshot };
}

export function registerVolunteer(
  snapshot: LumbungSnapshot,
  rawInput: unknown,
  now: number
): ActionResult<VolunteerProfile> {
  const parsed = registerVolunteerSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      message: parsed.error.issues[0]?.message ?? 'Lengkapi data pendaftaran relawan.',
      fieldErrors
    };
  }

  const profile: VolunteerProfile = {
    id: makeId('vol'),
    name: parsed.data.name,
    district: parsed.data.district,
    vehicle: parsed.data.vehicle,
    bbmBalanceIdr: 0,
    deltaPoints: 20, // Apresiasi awal bergabung jaringan penyelamat pangan
    socialMinutes: 0,
    completedMissions: 0,
    savedKg: 0,
    joinedAt: now
  };

  const nextSnapshot: LumbungSnapshot = {
    ...snapshot,
    updatedAt: now,
    volunteers: {
      ...snapshot.volunteers,
      [profile.id]: profile
    }
  };

  return { ok: true, data: profile, snapshot: nextSnapshot };
}

export function claimThriftBatch(
  snapshot: LumbungSnapshot,
  rawInput: unknown,
  now: number
): ActionResult<ThriftOrder> {
  const parsed = claimThriftSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      message: parsed.error.issues[0]?.message ?? 'Input klaim paket tidak valid.'
    };
  }

  const { batchId, buyerName, portions } = parsed.data;
  const batch = snapshot.batches[batchId];
  if (!batch || batch.channel !== 'thrift') {
    return {
      ok: false,
      errorCode: 'NOT_FOUND',
      message: 'Paket Tebus Hemat tidak ditemukan.'
    };
  }
  if (batch.status !== 'available' || batch.portionsLeft <= 0) {
    return {
      ok: false,
      errorCode: 'UNAVAILABLE',
      message: 'Maaf, seluruh porsi paket ini baru saja habis diklaim warga lain.'
    };
  }
  if (batch.expiresAt - now < 10 * 60_000) {
    return {
      ok: false,
      errorCode: 'NEAR_EXPIRY',
      message: 'Batas aman pengambilan paket ini kurang dari 10 menit sehingga ditutup otomatis.'
    };
  }
  if (portions > batch.portionsLeft) {
    return {
      ok: false,
      errorCode: 'INSUFFICIENT_STOCK',
      message: `Stok tersisa hanya ${batch.portionsLeft} porsi.`
    };
  }

  const totalPaidIdr = batch.thriftPrice * portions;
  const platformFeeIdr = Math.round(totalPaidIdr * 0.12);
  const merchantShareIdr = totalPaidIdr - platformFeeIdr;
  const hub = SIDOARJO_HUBS_MAP[batch.hubId];

  const order: ThriftOrder = {
    id: makeId('ord'),
    batchId: batch.id,
    batchTitle: batch.title,
    hubId: batch.hubId,
    hubName: hub?.name ?? 'Titik Sidoarjo',
    buyerName,
    portions,
    totalPaidIdr,
    merchantShareIdr,
    platformFeeIdr,
    pickupCode: makePickupCode(),
    status: 'reserved',
    createdAt: now
  };

  const remaining = batch.portionsLeft - portions;
  const portionRatio = portions / batch.portionsTotal;
  const savedKgIncrement = Number((batch.weightKg * portionRatio).toFixed(1));
  const co2Increment = Number((batch.co2PreventedKg * portionRatio).toFixed(1));
  const proteinIncrement = Math.round(batch.proteinGrams * portionRatio);

  const nextSnapshot: LumbungSnapshot = {
    ...snapshot,
    updatedAt: now,
    batches: {
      ...snapshot.batches,
      [batch.id]: {
        ...batch,
        portionsLeft: remaining,
        status: remaining === 0 ? 'delivered' : 'available'
      }
    },
    thriftOrders: {
      ...snapshot.thriftOrders,
      [order.id]: order
    },
    impactStats: {
      ...snapshot.impactStats,
      totalSavedKg: Number((snapshot.impactStats.totalSavedKg + savedKgIncrement).toFixed(1)),
      totalPortions: snapshot.impactStats.totalPortions + portions,
      totalCo2PreventedKg: Number(
        (snapshot.impactStats.totalCo2PreventedKg + co2Increment).toFixed(1)
      ),
      totalProteinGrams: snapshot.impactStats.totalProteinGrams + proteinIncrement,
      // 12% komisi platform langsung menopang subsidi BBM relawan misi gratis
      bbmFundPoolIdr: snapshot.impactStats.bbmFundPoolIdr + platformFeeIdr
    }
  };

  return { ok: true, data: order, snapshot: nextSnapshot };
}

export function acceptMission(
  snapshot: LumbungSnapshot,
  missionId: string,
  volunteerId: string,
  now: number
): ActionResult<RescueMission> {
  const volunteer = snapshot.volunteers[volunteerId];
  if (!volunteer) {
    return {
      ok: false,
      errorCode: 'NO_VOLUNTEER',
      message: 'Silakan daftar sebagai relawan terlebih dahulu sebelum mengambil misi.'
    };
  }

  const mission = snapshot.missions[missionId];
  if (!mission || mission.status !== 'open') {
    return {
      ok: false,
      errorCode: 'MISSION_UNAVAILABLE',
      message: 'Misi ini sudah diambil relawan lain atau tidak lagi tersedia.'
    };
  }
  if (mission.tightestExpiresAt - now < 10 * 60_000) {
    return {
      ok: false,
      errorCode: 'NEAR_EXPIRY',
      message: 'Batas aman konsumsi misi ini tersisa di bawah 10 menit sehingga ditutup demi keamanan pangan.'
    };
  }

  const updatedMission: RescueMission = {
    ...mission,
    status: 'accepted',
    assignedVolunteerId: volunteer.id,
    assignedVolunteerName: volunteer.name,
    acceptedAt: now
  };

  const nextBatches = { ...snapshot.batches };
  for (const bId of mission.batchIds) {
    if (nextBatches[bId]) {
      nextBatches[bId] = { ...nextBatches[bId], status: 'assigned' };
    }
  }

  return {
    ok: true,
    data: updatedMission,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      batches: nextBatches,
      missions: {
        ...snapshot.missions,
        [mission.id]: updatedMission
      }
    }
  };
}

export function advanceMissionStep(
  snapshot: LumbungSnapshot,
  missionId: string,
  volunteerId: string,
  nextStatus: Extract<MissionStatus, 'picked_up' | 'delivered'>,
  now: number
): ActionResult<RescueMission> {
  const mission = snapshot.missions[missionId];
  const volunteer = snapshot.volunteers[volunteerId];
  if (!mission || !volunteer) {
    return {
      ok: false,
      errorCode: 'NOT_FOUND',
      message: 'Misi atau profil relawan tidak ditemukan.'
    };
  }
  if (mission.assignedVolunteerId !== volunteerId) {
    return {
      ok: false,
      errorCode: 'FORBIDDEN',
      message: 'Misi ini sedang ditangani oleh relawan lain.'
    };
  }

  if (nextStatus === 'picked_up') {
    if (mission.status !== 'accepted') {
      return {
        ok: false,
        errorCode: 'INVALID_TRANSITION',
        message: 'Misi belum berada pada tahap penjemputan.'
      };
    }

    const updatedMission: RescueMission = {
      ...mission,
      status: 'picked_up',
      pickedUpAt: now
    };
    const nextBatches = { ...snapshot.batches };
    for (const bId of mission.batchIds) {
      if (nextBatches[bId]) {
        nextBatches[bId] = { ...nextBatches[bId], status: 'in_transit' };
      }
    }
    return {
      ok: true,
      data: updatedMission,
      snapshot: {
        ...snapshot,
        updatedAt: now,
        batches: nextBatches,
        missions: { ...snapshot.missions, [mission.id]: updatedMission }
      }
    };
  }

  // Transisi menuju 'delivered'
  if (mission.status !== 'picked_up') {
    return {
      ok: false,
      errorCode: 'INVALID_TRANSITION',
      message: 'Konfirmasi penjemputan terlebih dahulu sebelum menandai terkirim.'
    };
  }

  const updatedMission: RescueMission = {
    ...mission,
    status: 'delivered',
    deliveredAt: now
  };

  let addedCo2 = 0;
  let addedProtein = 0;
  const nextBatches = { ...snapshot.batches };
  for (const bId of mission.batchIds) {
    const b = nextBatches[bId];
    if (b) {
      addedCo2 += b.co2PreventedKg;
      addedProtein += b.proteinGrams;
      nextBatches[bId] = { ...b, portionsLeft: 0, status: 'delivered' };
    }
  }

  // Tandai permintaan posko tujuan yang terpenuhi
  const nextRequests = { ...snapshot.pantryRequests };
  for (const [reqId, req] of Object.entries(nextRequests)) {
    if (!req.fulfilled && req.hubId === mission.targetHubId) {
      nextRequests[reqId] = { ...req, fulfilled: true };
      break;
    }
  }

  const updatedVolunteer: VolunteerProfile = {
    ...volunteer,
    bbmBalanceIdr: volunteer.bbmBalanceIdr + mission.bbmAllowanceIdr,
    deltaPoints: volunteer.deltaPoints + mission.pointsReward,
    socialMinutes: volunteer.socialMinutes + mission.estimatedMinutes,
    completedMissions: volunteer.completedMissions + 1,
    savedKg: Number((volunteer.savedKg + mission.totalWeightKg).toFixed(1))
  };

  return {
    ok: true,
    data: updatedMission,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      batches: nextBatches,
      pantryRequests: nextRequests,
      volunteers: { ...snapshot.volunteers, [volunteer.id]: updatedVolunteer },
      missions: { ...snapshot.missions, [mission.id]: updatedMission },
      impactStats: {
        totalSavedKg: Number((snapshot.impactStats.totalSavedKg + mission.totalWeightKg).toFixed(1)),
        totalPortions: snapshot.impactStats.totalPortions + mission.totalPortions,
        totalCo2PreventedKg: Number((snapshot.impactStats.totalCo2PreventedKg + addedCo2).toFixed(1)),
        totalProteinGrams: snapshot.impactStats.totalProteinGrams + addedProtein,
        bbmFundPoolIdr: Math.max(0, snapshot.impactStats.bbmFundPoolIdr - mission.bbmAllowanceIdr),
        missionsCompleted: snapshot.impactStats.missionsCompleted + 1
      }
    }
  };
}

export function submitPantryRequest(
  snapshot: LumbungSnapshot,
  rawInput: unknown,
  now: number
): ActionResult<PantryRequest> {
  const parsed = submitPantryRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      message: parsed.error.issues[0]?.message ?? 'Periksa data permintaan posko.',
      fieldErrors
    };
  }

  const req: PantryRequest = {
    id: makeId('req'),
    hubId: parsed.data.hubId,
    priorityNeed: parsed.data.priorityNeed,
    portionsNeeded: parsed.data.portionsNeeded,
    urgencyLevel: parsed.data.urgencyLevel,
    note: parsed.data.note || 'Kebutuhan rutin harian posko gizi.',
    createdAt: now,
    fulfilled: false
  };

  const withRequest: LumbungSnapshot = {
    ...snapshot,
    updatedAt: now,
    pantryRequests: {
      ...snapshot.pantryRequests,
      [req.id]: req
    }
  };

  const dispatched = runAutoDispatch(withRequest, now);
  return { ok: true, data: req, snapshot: dispatched };
}

export function confirmPantryDelivery(
  snapshot: LumbungSnapshot,
  requestId: string,
  now: number
): ActionResult<PantryRequest> {
  const req = snapshot.pantryRequests[requestId];
  if (!req) {
    return {
      ok: false,
      errorCode: 'NOT_FOUND',
      message: 'Permintaan posko tidak ditemukan.'
    };
  }

  const updated: PantryRequest = { ...req, fulfilled: true };
  return {
    ok: true,
    data: updated,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      pantryRequests: {
        ...snapshot.pantryRequests,
        [requestId]: updated
      }
    }
  };
}

export function pledgeCsrSupport(
  snapshot: LumbungSnapshot,
  rawInput: unknown,
  now: number
): ActionResult<CsrPledge> {
  const parsed = pledgeCsrSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      message: parsed.error.issues[0]?.message ?? 'Periksa isian dukungan CSR.',
      fieldErrors
    };
  }

  const pledge: CsrPledge = {
    id: makeId('csr'),
    sponsorName: parsed.data.sponsorName,
    tier: parsed.data.tier,
    amountIdr: parsed.data.amountIdr,
    note: parsed.data.note || 'Dukungan operasional BBM relawan penyelamatan pangan Sidoarjo.',
    createdAt: now
  };

  return {
    ok: true,
    data: pledge,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      csrPledges: {
        ...snapshot.csrPledges,
        [pledge.id]: pledge
      },
      impactStats: {
        ...snapshot.impactStats,
        bbmFundPoolIdr: snapshot.impactStats.bbmFundPoolIdr + pledge.amountIdr
      }
    }
  };
}

export function markThriftOrderPickedUp(
  snapshot: LumbungSnapshot,
  orderId: string,
  now: number
): ActionResult<ThriftOrder> {
  const order = snapshot.thriftOrders[orderId];
  if (!order) {
    return {
      ok: false,
      errorCode: 'NOT_FOUND',
      message: 'Pesanan tidak ditemukan.'
    };
  }
  if (order.status === 'picked_up') {
    return { ok: true, data: order, snapshot };
  }

  const updated: ThriftOrder = { ...order, status: 'picked_up' };
  return {
    ok: true,
    data: updated,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      thriftOrders: {
        ...snapshot.thriftOrders,
        [orderId]: updated
      }
    }
  };
}

export function redeemVolunteerPoints(
  snapshot: LumbungSnapshot,
  volunteerId: string,
  pointsCost: number,
  rewardTitle: string,
  now: number
): ActionResult<VolunteerVoucher> {
  const volunteer = snapshot.volunteers[volunteerId];
  if (!volunteer) {
    return {
      ok: false,
      errorCode: 'NO_VOLUNTEER',
      message: 'Akun relawan tidak ditemukan.'
    };
  }
  if (pointsCost <= 0 || volunteer.deltaPoints < pointsCost) {
    return {
      ok: false,
      errorCode: 'INSUFFICIENT_POINTS',
      message: `Poin belum cukup. Dibutuhkan ${pointsCost} poin untuk menukar ${rewardTitle}.`
    };
  }

  const voucher: VolunteerVoucher = {
    id: makeId('vch'),
    volunteerId,
    title: rewardTitle,
    pointsCost,
    code: `VD-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: now
  };

  return {
    ok: true,
    data: voucher,
    snapshot: {
      ...snapshot,
      updatedAt: now,
      volunteers: {
        ...snapshot.volunteers,
        [volunteerId]: {
          ...volunteer,
          deltaPoints: volunteer.deltaPoints - pointsCost
        }
      },
      vouchers: {
        ...(snapshot.vouchers ?? {}),
        [voucher.id]: voucher
      }
    }
  };
}

export function withdrawVolunteerBbm(
  snapshot: LumbungSnapshot,
  volunteerId: string,
  now: number
): ActionResult<{ amountWithdrawn: number }> {
  const volunteer = snapshot.volunteers[volunteerId];
  if (!volunteer) {
    return {
      ok: false,
      errorCode: 'NO_VOLUNTEER',
      message: 'Akun relawan tidak ditemukan.'
    };
  }
  if (volunteer.bbmBalanceIdr <= 0) {
    return {
      ok: false,
      errorCode: 'EMPTY_BALANCE',
      message: 'Saldo uang bensin masih Rp 0. Selesaikan 1 antaran dulu untuk mengisi saldo.'
    };
  }

  const amountWithdrawn = volunteer.bbmBalanceIdr;
  return {
    ok: true,
    data: { amountWithdrawn },
    snapshot: {
      ...snapshot,
      updatedAt: now,
      volunteers: {
        ...snapshot.volunteers,
        [volunteerId]: {
          ...volunteer,
          bbmBalanceIdr: 0
        }
      }
    }
  };
}

/**
 * Menyegarkan ulang batch contoh (`batch-seed-*`) yang sudah kedaluwarsa atau hampir habis waktunya (<15 mnt)
 * tanpa menghapus batch buatan pengguna, pesanan, relawan, voucher, maupun donasi CSR yang tersimpan.
 */
export function replenishExpiredSeedBatches(
  snapshot: LumbungSnapshot,
  freshSeed: LumbungSnapshot,
  now: number
): { snapshot: LumbungSnapshot; changed: boolean } {
  const batches: Record<string, SurplusBatch> = { ...snapshot.batches };
  let changed = false;

  for (const [seedId, freshBatch] of Object.entries(freshSeed.batches)) {
    const existing = batches[seedId];
    const needsReplenish =
      !existing ||
      existing.status === 'expired' ||
      (existing.status === 'available' && existing.expiresAt - now < 15 * 60_000);

    if (needsReplenish) {
      batches[seedId] = freshBatch;
      changed = true;
    }
  }

  if (!changed) {
    return { snapshot, changed: false };
  }

  const updatedSnapshot: LumbungSnapshot = {
    ...snapshot,
    updatedAt: now,
    batches
  };

  return {
    snapshot: runAutoDispatch(updatedSnapshot, now),
    changed: true
  };
}

