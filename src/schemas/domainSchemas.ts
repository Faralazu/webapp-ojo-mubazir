import { z } from 'zod';
import { SIDOARJO_DISTRICTS, SIDOARJO_HUBS_MAP } from '../data/sidoarjoHubs';

export function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}

const validHubIds = Object.keys(SIDOARJO_HUBS_MAP);

export const createSurplusBatchSchema = z
  .object({
    donorName: z
      .string()
      .transform(sanitizeText)
      .refine((v) => v.length >= 2 && v.length <= 60, {
        message: 'Nama donor atau usaha harus 2 hingga 60 karakter.'
      }),
    hubId: z
      .string()
      .refine((v) => validHubIds.includes(v) && SIDOARJO_HUBS_MAP[v]?.kind !== 'landfill', {
        message: 'Pilih titik lokasi pengambilan Sidoarjo yang valid.'
      }),
    channel: z.enum(['donation', 'thrift']),
    category: z.enum(['cooked_meal', 'bakery', 'produce', 'protein_pack']),
    title: z
      .string()
      .transform(sanitizeText)
      .refine((v) => v.length >= 3 && v.length <= 80, {
        message: 'Nama paket makanan harus 3 hingga 80 karakter.'
      }),
    portions: z.coerce
      .number()
      .int('Jumlah porsi harus berupa bilangan bulat.')
      .min(1, 'Minimal 1 porsi.')
      .max(500, 'Maksimal 500 porsi per unggahan.'),
    ttlMinutes: z.coerce
      .number()
      .int('Batas aman konsumsi harus bilangan bulat.')
      .min(20, 'Batas aman konsumsi minimal 20 menit agar kurir sempat mengantar makanan dalam kondisi layak.')
      .max(360, 'Batas aman konsumsi maksimal 360 menit (6 jam).'),
    originalPrice: z.coerce.number().min(0).max(500000).default(0),
    volunteerBonusPortion: z.boolean().default(false),
    imageUrl: z
      .string()
      .max(260000, 'Ukuran foto terlalu besar, coba pilih foto yang lebih kecil.')
      .refine(
        (v) => !v || v.startsWith('/images/') || v.startsWith('data:image/'),
        'Format URL foto tidak valid.'
      )
      .optional()
  })
  .superRefine((data, ctx) => {
    if (data.channel === 'thrift' && data.originalPrice < 5000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['originalPrice'],
        message: 'Untuk paket Tebus Hemat, isi harga normal per porsi minimal Rp 5.000.'
      });
    }
  });

export const registerVolunteerSchema = z.object({
  name: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 50, {
      message: 'Nama relawan harus 2 hingga 50 karakter.'
    }),
  district: z
    .string()
    .transform(sanitizeText)
    .refine((v) => SIDOARJO_DISTRICTS.includes(v), {
      message: 'Pilih kecamatan wilayah tugas di Sidoarjo.'
    }),
  vehicle: z.enum(['motor', 'sepeda', 'mobil'])
});

export const claimThriftSchema = z.object({
  batchId: z.string().min(1, 'Paket tidak ditemukan.'),
  buyerName: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 50, {
      message: 'Masukkan nama pengambil (2–50 karakter).'
    }),
  portions: z.coerce
    .number()
    .int('Jumlah porsi harus angka bulat.')
    .min(1, 'Minimal klaim 1 porsi.')
    .max(20, 'Maksimal klaim 20 porsi per transaksi.')
});

export const submitPantryRequestSchema = z.object({
  hubId: z
    .string()
    .refine((v) => {
      const hub = SIDOARJO_HUBS_MAP[v];
      return Boolean(hub && (hub.kind === 'pantry' || hub.kind === 'flood_post'));
    }, { message: 'Pilih posko gizi atau panti tujuan yang valid.' }),
  priorityNeed: z.enum(['balita_stunting', 'siaga_banjir', 'lansia_dhuafa']),
  portionsNeeded: z.coerce
    .number()
    .int()
    .min(5, 'Minimal kebutuhan 5 porsi.')
    .max(400, 'Maksimal kebutuhan 400 porsi per permintaan.'),
  urgencyLevel: z.coerce.number().int().min(1).max(3) as z.ZodType<1 | 2 | 3>,
  note: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 160, {
      message: 'Catatan maksimal 160 karakter.'
    })
});

export const pledgeCsrSchema = z.object({
  sponsorName: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 60, {
      message: 'Masukkan nama perusahaan atau donatur (2–60 karakter).'
    }),
  tier: z.enum(['micro_fuel', 'sme_partner', 'industrial_esg']),
  amountIdr: z.coerce
    .number()
    .int()
    .min(10000, 'Nominal dukungan minimal Rp 10.000.')
    .max(50000000, 'Nominal dukungan simulasi maksimal Rp 50.000.000.'),
  note: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 140, {
      message: 'Catatan maksimal 140 karakter.'
    })
});
