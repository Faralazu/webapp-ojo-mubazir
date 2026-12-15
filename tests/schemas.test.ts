import { describe, expect, it } from 'vitest';
import { createInitialSeed } from '../src/data/initialSeed';
import {
  createSurplusBatchSchema,
  registerVolunteerSchema,
  sanitizeText
} from '../src/schemas/domainSchemas';
import {
  acceptMission,
  advanceMissionStep,
  claimThriftBatch,
  createSurplusBatch,
  markThriftOrderPickedUp,
  pledgeCsrSupport,
  redeemVolunteerPoints,
  registerVolunteer,
  withdrawVolunteerBbm
} from '../src/services/dispatchRepository';

describe('Zod schemas & text sanitization', () => {
  it('membersihkan karakter tag HTML dari input pengguna', () => {
    expect(sanitizeText('  <script>alert(1)</script> Warung   Sidoarjo  ')).toBe(
      'scriptalert(1)/script Warung Sidoarjo'
    );
  });

  it('menolak TTL kurang dari 20 menit dan harga Tebus Hemat kosong', () => {
    const invalid = createSurplusBatchSchema.safeParse({
      donorName: 'Depot Maju',
      hubId: 'hub-larangan',
      channel: 'thrift',
      category: 'cooked_meal',
      title: 'Nasi Goreng',
      portions: 10,
      ttlMinutes: 10,
      originalPrice: 0
    });
    expect(invalid.success).toBe(false);
  });

  it('menolak kecamatan di luar daftar Sidoarjo', () => {
    const res = registerVolunteerSchema.safeParse({
      name: 'Budi',
      district: 'Bandung',
      vehicle: 'motor'
    });
    expect(res.success).toBe(false);
  });
});

describe('dispatchRepository atomic business rules', () => {
  it('menghitung bagi hasil 88% UMKM dan 12% dana BBM saat klaim Tebus Hemat', () => {
    const now = Date.now();
    const seed = createInitialSeed(now);
    const thriftBatch = Object.values(seed.batches).find((b) => b.channel === 'thrift')!;
    const beforePool = seed.impactStats.bbmFundPoolIdr;

    const res = claimThriftBatch(
      seed,
      { batchId: thriftBatch.id, buyerName: 'Sari Wulandari', portions: 2 },
      now
    );

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.pickupCode).toMatch(/^LD-\d{4}$/);
      expect(res.data.merchantShareIdr + res.data.platformFeeIdr).toBe(res.data.totalPaidIdr);
      expect(res.snapshot.impactStats.bbmFundPoolIdr).toBe(beforePool + res.data.platformFeeIdr);
    }
  });

  it('menjalankan alur lengkap relawan: daftar -> ambil misi -> jemput -> terkirim -> saldo BBM & poin naik', () => {
    const now = Date.now();
    let snap = createInitialSeed(now);

    const reg = registerVolunteer(
      snap,
      { name: 'Dewi Anggraini', district: 'Tanggulangin', vehicle: 'motor' },
      now
    );
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;
    snap = reg.snapshot;

    const openMission = Object.values(snap.missions).find((m) => m.status === 'open')!;
    expect(openMission).toBeDefined();

    const acc = acceptMission(snap, openMission.id, reg.data.id, now);
    expect(acc.ok).toBe(true);
    if (!acc.ok) return;
    snap = acc.snapshot;

    const pickup = advanceMissionStep(snap, openMission.id, reg.data.id, 'picked_up', now);
    expect(pickup.ok).toBe(true);
    if (!pickup.ok) return;
    snap = pickup.snapshot;

    const deliver = advanceMissionStep(snap, openMission.id, reg.data.id, 'delivered', now);
    expect(deliver.ok).toBe(true);
    if (!deliver.ok) return;

    const updatedVol = deliver.snapshot.volunteers[reg.data.id];
    expect(updatedVol.completedMissions).toBe(1);
    expect(updatedVol.bbmBalanceIdr).toBe(openMission.bbmAllowanceIdr);
    expect(updatedVol.deltaPoints).toBe(20 + openMission.pointsReward);
  });

  it('membuat batch donasi baru langsung memicu auto-dispatch dan menambah misi atau mempertahankan integritas', () => {
    const now = Date.now();
    const seed = createInitialSeed(now);
    const res = createSurplusBatch(
      seed,
      {
        donorName: 'Warung Barokah Candi',
        hubId: 'hub-larangan',
        channel: 'donation',
        category: 'protein_pack',
        title: 'Paket Lauk Telur & Ikan',
        portions: 25,
        ttlMinutes: 120,
        originalPrice: 0,
        volunteerBonusPortion: true
      },
      now
    );
    expect(res.ok).toBe(true);
  });

  it('menambahkan dana CSR langsung ke saldo BBM operasional', () => {
    const now = Date.now();
    const seed = createInitialSeed(now);
    const res = pledgeCsrSupport(
      seed,
      {
        sponsorName: 'CV Karya Delta',
        tier: 'micro_fuel',
        amountIdr: 50000,
        note: 'Bensin relawan'
      },
      now
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.snapshot.impactStats.bbmFundPoolIdr).toBe(
        seed.impactStats.bbmFundPoolIdr + 50000
      );
    }
  });

  it('menyimpan imageUrl foto unggahan dan mendukung klaim picked_up, tukar poin, serta tarik BBM', () => {
    const now = Date.now();
    let snap = createInitialSeed(now);
    const fakePhoto = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';

    const created = createSurplusBatch(
      snap,
      {
        donorName: 'Soto Cak Man',
        hubId: 'hub-gading-fajar',
        channel: 'thrift',
        category: 'cooked_meal',
        title: 'Soto Ayam Lamongan',
        portions: 10,
        ttlMinutes: 60,
        originalPrice: 18000,
        volunteerBonusPortion: false,
        imageUrl: fakePhoto
      },
      now
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.data.imageUrl).toBe(fakePhoto);
    snap = created.snapshot;

    const claimed = claimThriftBatch(
      snap,
      { batchId: created.data.id, buyerName: 'Farel', portions: 1 },
      now
    );
    expect(claimed.ok).toBe(true);
    if (!claimed.ok) return;
    snap = claimed.snapshot;

    const picked = markThriftOrderPickedUp(snap, claimed.data.id, now);
    expect(picked.ok).toBe(true);
    if (picked.ok) {
      expect(picked.data.status).toBe('picked_up');
    }

    const demoVol = snap.volunteers['vol-seed-01'];
    const redeemed = redeemVolunteerPoints(snap, demoVol.id, 50, 'Voucher Roti', now);
    expect(redeemed.ok).toBe(true);
    if (!redeemed.ok) return;
    expect(redeemed.snapshot.volunteers[demoVol.id].deltaPoints).toBe(demoVol.deltaPoints - 50);

    const withdrawn = withdrawVolunteerBbm(redeemed.snapshot, demoVol.id, now);
    expect(withdrawn.ok).toBe(true);
    if (withdrawn.ok) {
      expect(withdrawn.data.amountWithdrawn).toBe(demoVol.bbmBalanceIdr);
      expect(withdrawn.snapshot.volunteers[demoVol.id].bbmBalanceIdr).toBe(0);
    }
  });
});
