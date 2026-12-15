import type { FoodCategory, PantryFocus } from '../types/domain';

export interface CategoryProfile {
  label: string;
  shortLabel: string;
  weightPerPortionKg: number;
  proteinPerPortionGrams: number;
  caloriesPerPortion: number;
  co2PerKg: number;
  riskMultiplier: number;
  defaultTtlMinutes: number;
}

export const FOOD_CATEGORY_PROFILES: Record<FoodCategory, CategoryProfile> = {
  cooked_meal: {
    label: 'Nasi & lauk siap santap',
    shortLabel: 'Nasi & lauk',
    weightPerPortionKg: 0.42,
    proteinPerPortionGrams: 18,
    caloriesPerPortion: 560,
    co2PerKg: 2.5,
    riskMultiplier: 1.45,
    defaultTtlMinutes: 60
  },
  protein_pack: {
    label: 'Lauk protein & susu anak',
    shortLabel: 'Protein & susu',
    weightPerPortionKg: 0.32,
    proteinPerPortionGrams: 24,
    caloriesPerPortion: 420,
    co2PerKg: 3.1,
    riskMultiplier: 1.35,
    defaultTtlMinutes: 90
  },
  bakery: {
    label: 'Roti, kue & bakery',
    shortLabel: 'Roti & kue',
    weightPerPortionKg: 0.25,
    proteinPerPortionGrams: 8,
    caloriesPerPortion: 340,
    co2PerKg: 1.8,
    riskMultiplier: 1.05,
    defaultTtlMinutes: 180
  },
  produce: {
    label: 'Sayur & buah segar pasar',
    shortLabel: 'Sayur & buah',
    weightPerPortionKg: 0.55,
    proteinPerPortionGrams: 5,
    caloriesPerPortion: 180,
    co2PerKg: 1.4,
    riskMultiplier: 0.9,
    defaultTtlMinutes: 240
  }
};

export const PANTRY_FOCUS_LABELS: Record<PantryFocus, string> = {
  balita_stunting: 'Prioritas gizi balita',
  siaga_banjir: 'Posko siaga banjir',
  lansia_dhuafa: 'Lansia & warga rentan'
};

export function estimateBatchMetrics(
  category: FoodCategory,
  portions: number,
  originalPrice = 0
): {
  weightKg: number;
  proteinGrams: number;
  calories: number;
  co2PreventedKg: number;
  thriftPrice: number;
} {
  const profile = FOOD_CATEGORY_PROFILES[category];
  const safePortions = Math.max(1, Math.round(portions));
  const weightKg = Number((safePortions * profile.weightPerPortionKg).toFixed(1));
  const proteinGrams = Math.round(safePortions * profile.proteinPerPortionGrams);
  const calories = Math.round(safePortions * profile.caloriesPerPortion);
  const co2PreventedKg = Number((weightKg * profile.co2PerKg).toFixed(1));

  // Diskon rata-rata 60% dibulatkan ke kelipatan Rp 500 terdekat
  const rawDiscounted = originalPrice > 0 ? originalPrice * 0.4 : 0;
  const thriftPrice =
    rawDiscounted > 0 ? Math.max(2000, Math.round(rawDiscounted / 500) * 500) : 0;

  return {
    weightKg,
    proteinGrams,
    calories,
    co2PreventedKg,
    thriftPrice
  };
}
