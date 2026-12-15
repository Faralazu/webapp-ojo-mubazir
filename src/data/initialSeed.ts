import { estimateBatchMetrics } from '../engine/nutritionEstimator';
import { runAutoDispatch } from '../services/dispatchRepository';
import type { LumbungSnapshot, SurplusBatch } from '../types/domain';

function makeSeedBatch(
  id: string,
  donorName: string,
  hubId: string,
  channel: SurplusBatch['channel'],
  category: SurplusBatch['category'],
  title: string,
  portions: number,
  ttlMinutes: number,
  originalPrice: number,
  volunteerBonusPortion: boolean,
  imageUrl: string,
  now: number
): SurplusBatch {
  const metrics = estimateBatchMetrics(category, portions, originalPrice);
  return {
    id,
    donorName,
    hubId,
    channel,
    category,
    title,
    portionsTotal: portions,
    portionsLeft: portions,
    weightKg: metrics.weightKg,
    proteinGrams: metrics.proteinGrams,
    calories: metrics.calories,
    co2PreventedKg: metrics.co2PreventedKg,
    originalPrice: channel === 'thrift' ? originalPrice : 0,
    thriftPrice: channel === 'thrift' ? metrics.thriftPrice : 0,
    createdAt: now - 10 * 60_000,
    expiresAt: now + ttlMinutes * 60_000,
    volunteerBonusPortion,
    status: 'available',
    imageUrl
  };
}

export function createInitialSeed(now = Date.now()): LumbungSnapshot {
  const batches: Record<string, SurplusBatch> = {
    'batch-seed-01': makeSeedBatch(
      'batch-seed-01',
      'Warung Bu Ning Larangan',
      'hub-larangan',
      'thrift',
      'cooked_meal',
      'Nasi Lauk Bandeng Presto & Sayur',
      18,
      42,
      22000,
      true,
      '/images/food-cooked-meal.jpg',
      now
    ),
    'batch-seed-02': makeSeedBatch(
      'batch-seed-02',
      'Roti Senja Gading Fajar',
      'hub-gading-fajar',
      'thrift',
      'bakery',
      'Paket 4 Roti Manis & Croissant Sore',
      24,
      150,
      32000,
      false,
      '/images/food-bakery.jpg',
      now
    ),
    'batch-seed-03': makeSeedBatch(
      'batch-seed-03',
      'Kopi & Dapur Ponti',
      'hub-alun-alun',
      'thrift',
      'cooked_meal',
      'Rice Bowl Ayam Sambal Matah',
      14,
      52,
      25000,
      true,
      '/images/food-rice-bowl.jpg',
      now
    ),
    'batch-seed-04': makeSeedBatch(
      'batch-seed-04',
      'Depot Segar Tropodo',
      'hub-waru',
      'thrift',
      'protein_pack',
      'Paket Telur Bacem & Tahu Ungkep',
      20,
      120,
      18000,
      false,
      '/images/food-protein.jpg',
      now
    ),
    'batch-seed-05': makeSeedBatch(
      'batch-seed-05',
      'Lapak Buah Makmur Krian',
      'hub-krian',
      'thrift',
      'produce',
      'Paket Pisang Raja & Sayur Lodeh Segar',
      16,
      210,
      15000,
      false,
      '/images/food-produce.jpg',
      now
    ),
    // Batch Donasi Gratis untuk diproses mesin matching & rute 2-Opt
    'batch-seed-06': makeSeedBatch(
      'batch-seed-06',
      'Katering Berkah Porong',
      'hub-porong',
      'donation',
      'cooked_meal',
      'Nasi Kotak Ayam Kecap Siap Santap',
      45,
      75,
      0,
      true,
      '/images/food-nasi-kotak.jpg',
      now
    ),
    'batch-seed-07': makeSeedBatch(
      'batch-seed-07',
      'Pedagang Sayur & Lauk Larangan',
      'hub-larangan',
      'donation',
      'cooked_meal',
      'Paket Nasi Soto & Telur Pindang',
      35,
      90,
      0,
      true,
      '/images/food-soto.jpg',
      now
    ),
    'batch-seed-08': makeSeedBatch(
      'batch-seed-08',
      'Sentra Susu & Kedelai Gading Fajar',
      'hub-gading-fajar',
      'donation',
      'protein_pack',
      'Susu Kedelai Hangat & Puding Protein Balita',
      40,
      135,
      0,
      false,
      '/images/food-protein.jpg',
      now
    ),
    'batch-seed-09': makeSeedBatch(
      'batch-seed-09',
      'Dapur Industri Gedangan',
      'hub-gedangan',
      'donation',
      'cooked_meal',
      'Nasi Lauk Ikan Tongkol & Tumis Buncis',
      30,
      105,
      0,
      true,
      '/images/food-ikan-tongkol.jpg',
      now
    ),
    'batch-seed-10': makeSeedBatch(
      'batch-seed-10',
      'Bakery Hangat Waru',
      'hub-waru',
      'donation',
      'bakery',
      'Roti Gandum & Susu Kotak Anak',
      32,
      180,
      0,
      false,
      '/images/food-roti-susu.jpg',
      now
    )
  };

  const baseSnapshot: LumbungSnapshot = {
    version: 1,
    updatedAt: now,
    batches,
    volunteers: {
      'vol-seed-01': {
        id: 'vol-seed-01',
        name: 'Rendra Pratama',
        district: 'Candi',
        vehicle: 'motor',
        bbmBalanceIdr: 42000,
        deltaPoints: 340,
        socialMinutes: 195,
        completedMissions: 5,
        savedKg: 34.0,
        joinedAt: now - 5 * 86_400_000
      }
    },
    missions: {},
    pantryRequests: {
      'req-seed-01': {
        id: 'req-seed-01',
        hubId: 'hub-posko-kedungbanteng',
        priorityNeed: 'siaga_banjir',
        portionsNeeded: 80,
        urgencyLevel: 3,
        note: 'Genangan 35 cm masih menutup akses gang timur Kedungbanteng; dibutuhkan nasi siap santap.',
        createdAt: now - 45 * 60_000,
        fulfilled: false
      },
      'req-seed-02': {
        id: 'req-seed-02',
        hubId: 'hub-posko-candi',
        priorityNeed: 'balita_stunting',
        portionsNeeded: 50,
        urgencyLevel: 2,
        note: 'Jadwal posyandu sore membutuhkan tambahan lauk protein dan susu hangat balita.',
        createdAt: now - 30 * 60_000,
        fulfilled: false
      },
      'req-seed-03': {
        id: 'req-seed-03',
        hubId: 'hub-posko-buduran',
        priorityNeed: 'lansia_dhuafa',
        portionsNeeded: 40,
        urgencyLevel: 2,
        note: 'Makan malam panti lansia Banjarkemantren membutuhkan menu lunak bergizi.',
        createdAt: now - 25 * 60_000,
        fulfilled: false
      }
    },
    thriftOrders: {},
    csrPledges: {
      'csr-seed-01': {
        id: 'csr-seed-01',
        sponsorName: 'PT Delta Packaging Sejahtera (Kawasan SIER–Waru)',
        tier: 'industrial_esg',
        amountIdr: 2500000,
        note: 'Sponsorship operasional BBM relawan koridor Waru–Tanggulangin bulan Desember.',
        createdAt: now - 3 * 86_400_000
      },
      'csr-seed-02': {
        id: 'csr-seed-02',
        sponsorName: 'Komunitas Alumni SMAN 1 Sidoarjo',
        tier: 'sme_partner',
        amountIdr: 500000,
        note: 'Patungan bensin kurir mahasiswa untuk posko banjir Kedungbanteng.',
        createdAt: now - 86_400_000
      }
    },
    vouchers: {},
    impactStats: {
      totalSavedKg: 148.6,
      totalPortions: 412,
      totalCo2PreventedKg: 371.5,
      totalProteinGrams: 7420,
      bbmFundPoolIdr: 1450000,
      missionsCompleted: 19
    }
  };

  return runAutoDispatch(baseSnapshot, now);
}
