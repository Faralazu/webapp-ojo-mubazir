import type { FoodCategory, SurplusBatch } from '../types/domain';

export function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function formatMinutesLeft(expiresAt: number, now: number): string {
  const diffSec = Math.max(0, Math.floor((expiresAt - now) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}j ${String(remMins).padStart(2, '0')}m`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFriendlyCountdown(expiresAt: number, now: number): string {
  const diffMin = Math.max(0, Math.ceil((expiresAt - now) / 60_000));
  if (diffMin <= 10) return 'Hampir habis';
  if (diffMin < 60) return `Masih ${diffMin} menit`;
  const hrs = Math.floor(diffMin / 60);
  const rem = diffMin % 60;
  if (rem === 0) return `Masih ${hrs} jam`;
  return `Masih ${hrs} jam ${rem} mnt`;
}

export function getMinutesRemaining(expiresAt: number, now: number): number {
  return Math.max(0, Math.ceil((expiresAt - now) / 60_000));
}

export function isCriticalTtl(expiresAt: number, now: number): boolean {
  return expiresAt - now < 45 * 60_000 && expiresAt > now;
}

export function formatSocialHours(totalMinutes: number): string {
  const hrs = (totalMinutes / 60).toFixed(1).replace('.', ',');
  return `${hrs} jam`;
}

export function getCategoryImage(category: FoodCategory): string {
  switch (category) {
    case 'cooked_meal':
      return '/images/food-cooked-meal.jpg';
    case 'bakery':
      return '/images/food-bakery.jpg';
    case 'produce':
      return '/images/food-produce.jpg';
    case 'protein_pack':
      return '/images/food-protein.jpg';
  }
}

export function getBatchImage(batch: Pick<SurplusBatch, 'category' | 'imageUrl'>): string {
  if (batch.imageUrl && batch.imageUrl.trim().length > 0) {
    return batch.imageUrl;
  }
  return getCategoryImage(batch.category);
}

export const PRESET_FOOD_GALLERY: Array<{ label: string; url: string; category: FoodCategory }> = [
  { label: 'Nasi Bandeng', url: '/images/food-cooked-meal.jpg', category: 'cooked_meal' },
  { label: 'Rice Bowl', url: '/images/food-rice-bowl.jpg', category: 'cooked_meal' },
  { label: 'Soto Ayam', url: '/images/food-soto.jpg', category: 'cooked_meal' },
  { label: 'Nasi Kotak', url: '/images/food-nasi-kotak.jpg', category: 'cooked_meal' },
  { label: 'Tongkol Balado', url: '/images/food-ikan-tongkol.jpg', category: 'cooked_meal' },
  { label: 'Roti & Kue', url: '/images/food-bakery.jpg', category: 'bakery' },
  { label: 'Roti & Susu', url: '/images/food-roti-susu.jpg', category: 'bakery' },
  { label: 'Telur & Tempe', url: '/images/food-protein.jpg', category: 'protein_pack' },
  { label: 'Sayur & Buah', url: '/images/food-produce.jpg', category: 'produce' }
];
