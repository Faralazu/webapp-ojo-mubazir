import type { BuildingTier3D, LocationHub } from '../types/domain';

function makeRect(lng: number, lat: number, halfLng: number, halfLat: number, rotDeg = 0): [number, number][] {
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const corners: [number, number][] = [
    [-halfLng, -halfLat],
    [halfLng, -halfLat],
    [halfLng, halfLat],
    [-halfLng, halfLat]
  ];
  const rotated: [number, number][] = corners.map(([dx, dy]) => [
    Number((lng + dx * cos - dy * sin).toFixed(6)),
    Number((lat + dx * sin + dy * cos).toFixed(6))
  ]);
  rotated.push(rotated[0]);
  return rotated;
}

function makeOctagon(lng: number, lat: number, rLng: number, rLat: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    pts.push([
      Number((lng + Math.cos(a) * rLng).toFixed(6)),
      Number((lat + Math.sin(a) * rLat).toFixed(6))
    ]);
  }
  pts.push(pts[0]);
  return pts;
}

function buildCulinaryTiers(id: string, lng: number, lat: number, scale = 1, rot = 10): BuildingTier3D[] {
  return [
    {
      id: `${id}-podium`,
      polygon: makeRect(lng, lat, 0.0017 * scale, 0.0012 * scale, rot),
      base: 0,
      height: Math.round(145 * scale),
      color: '#B5720C'
    },
    {
      id: `${id}-canopy`,
      polygon: makeRect(lng + 0.0001, lat + 0.0001, 0.0011 * scale, 0.0008 * scale, rot),
      base: Math.round(145 * scale),
      height: Math.round(235 * scale),
      color: '#D99426'
    }
  ];
}

function buildPantryTiers(id: string, lng: number, lat: number, scale = 1, rot = -8): BuildingTier3D[] {
  return [
    {
      id: `${id}-base`,
      polygon: makeRect(lng, lat, 0.0015 * scale, 0.0013 * scale, rot),
      base: 0,
      height: Math.round(150 * scale),
      color: '#0D5C54'
    },
    {
      id: `${id}-upper`,
      polygon: makeRect(lng, lat + 0.00015, 0.00095 * scale, 0.00085 * scale, rot),
      base: Math.round(150 * scale),
      height: Math.round(240 * scale),
      color: '#1F7A70'
    }
  ];
}

function buildLandfillTiers(id: string, lng: number, lat: number): BuildingTier3D[] {
  return [
    {
      id: `${id}-mound-1`,
      polygon: makeOctagon(lng, lat, 0.0029, 0.0023),
      base: 0,
      height: 115,
      color: '#5C2622'
    },
    {
      id: `${id}-mound-2`,
      polygon: makeOctagon(lng + 0.0002, lat + 0.0001, 0.0020, 0.0016),
      base: 115,
      height: 225,
      color: '#8F2D25'
    },
    {
      id: `${id}-mound-3`,
      polygon: makeOctagon(lng + 0.0003, lat + 0.00015, 0.0011, 0.0009),
      base: 225,
      height: 320,
      color: '#BA3228'
    }
  ];
}

export const SIDOARJO_DISTRICTS: string[] = [
  'Sidoarjo Kota',
  'Buduran',
  'Candi',
  'Tanggulangin',
  'Porong',
  'Jabon',
  'Gedangan',
  'Waru',
  'Taman',
  'Krian',
  'Sukodono',
  'Sedati'
];

export const SIDOARJO_CAMERA_PRESETS = {
  all: {
    label: 'Seluruh Delta',
    lng: 112.695,
    lat: -7.456,
    zoom: 10.85,
    pitch: 46,
    bearing: -10
  },
  kota: {
    label: 'Kota & Larangan',
    lng: 112.714,
    lat: -7.456,
    zoom: 13.0,
    pitch: 54,
    bearing: -18
  },
  selatan: {
    label: 'Tanggulangin–Jabon',
    lng: 112.732,
    lat: -7.516,
    zoom: 12.6,
    pitch: 52,
    bearing: -10
  },
  barat: {
    label: 'Waru–Taman–Krian',
    lng: 112.658,
    lat: -7.382,
    zoom: 12.1,
    pitch: 48,
    bearing: -12
  }
} as const;

export const SIDOARJO_HUBS: LocationHub[] = [
  {
    id: 'hub-larangan',
    name: 'Pasar Larangan & Sentra Pangan',
    shortName: 'Pasar Larangan',
    district: 'Candi',
    kind: 'market',
    lat: -7.4605,
    lng: 112.7155,
    addressHint: 'Jl. Mojopahit, Larangan, Kec. Candi',
    description: 'Pasar induk harian dengan volume sayur, lauk matang, dan kue basah tertinggi di koridor tengah Sidoarjo.',
    elevationMeters: 240,
    tiers: buildCulinaryTiers('larangan', 112.7155, -7.4605, 1.05, 8)
  },
  {
    id: 'hub-gading-fajar',
    name: 'Sentra Kuliner Gading Fajar',
    shortName: 'Gading Fajar',
    district: 'Sidoarjo Kota',
    kind: 'culinary_center',
    lat: -7.4545,
    lng: 112.7032,
    addressHint: 'Koridor Gading Fajar, Sepande, Sidoarjo',
    description: 'Pusat UMKM kuliner sore hingga malam hari dengan potensi surplus nasi lauk dan roti layak konsumsi.',
    elevationMeters: 225,
    tiers: buildCulinaryTiers('gading', 112.7032, -7.4545, 0.96, -12)
  },
  {
    id: 'hub-alun-alun',
    name: 'Kawasan Kuliner Alun-Alun & Ponti',
    shortName: 'Alun-Alun Sidoarjo',
    district: 'Sidoarjo Kota',
    kind: 'culinary_center',
    lat: -7.4465,
    lng: 112.7183,
    addressHint: 'Jl. A. Yani & Jl. Ponti, Sidoarjo Kota',
    description: 'Klaster kafe, katering acara perkantoran, dan bakery modern pusat kota Sidoarjo.',
    elevationMeters: 230,
    tiers: buildCulinaryTiers('alun', 112.7183, -7.4465, 1.0, 5)
  },
  {
    id: 'hub-waru',
    name: 'Sentra Bakery & Kuliner Waru',
    shortName: 'Kuliner Waru',
    district: 'Waru',
    kind: 'culinary_center',
    lat: -7.3588,
    lng: 112.7285,
    addressHint: 'Koridor Bungurasih & Tropodo, Kec. Waru',
    description: 'Hub transit perbatasan selatan Surabaya dengan puluhan katering pekerja dan gerai roti harian.',
    elevationMeters: 220,
    tiers: buildCulinaryTiers('waru', 112.7285, -7.3588, 0.98, 16)
  },
  {
    id: 'hub-gedangan',
    name: 'Pasar & Dapur UMKM Gedangan',
    shortName: 'Pasar Gedangan',
    district: 'Gedangan',
    kind: 'market',
    lat: -7.3895,
    lng: 112.7252,
    addressHint: 'Jl. Raya Gedangan, Kec. Gedangan',
    description: 'Titik temu pemasok bahan segar dan katering industri kawasan Gedangan.',
    elevationMeters: 210,
    tiers: buildCulinaryTiers('gedangan', 112.7252, -7.3895, 0.92, -6)
  },
  {
    id: 'hub-krian',
    name: 'Pasar Baru Krian',
    shortName: 'Pasar Krian',
    district: 'Krian',
    kind: 'market',
    lat: -7.4092,
    lng: 112.5785,
    addressHint: 'Jl. Raya Krian, Kec. Krian',
    description: 'Pusat distribusi pangan Sidoarjo barat dengan surplus buah, sayur, dan warung makan keluarga.',
    elevationMeters: 235,
    tiers: buildCulinaryTiers('krian', 112.5785, -7.4092, 1.02, 14)
  },
  {
    id: 'hub-porong',
    name: 'Pasar Baru Porong',
    shortName: 'Pasar Porong',
    district: 'Porong',
    kind: 'market',
    lat: -7.5378,
    lng: 112.6968,
    addressHint: 'Jl. Raya Porong, Kec. Porong',
    description: 'Penyuplai utama pangan matang wilayah selatan yang sangat dekat ke posko rawan banjir Tanggulangin.',
    elevationMeters: 220,
    tiers: buildCulinaryTiers('porong', 112.6968, -7.5378, 0.95, -15)
  },
  {
    id: 'hub-posko-candi',
    name: 'Panti Asuhan & Posko Gizi Candi',
    shortName: 'Posko Gizi Candi',
    district: 'Candi',
    kind: 'pantry',
    lat: -7.4792,
    lng: 112.7115,
    addressHint: 'Balonggabus & Klurak, Kec. Candi',
    description: 'Posko pendampingan gizi balita dan anak asuh binaan kader kesehatan wilayah Candi.',
    focusTag: 'balita_stunting',
    elevationMeters: 240,
    tiers: buildPantryTiers('candi', 112.7115, -7.4792, 1.0, -8)
  },
  {
    id: 'hub-posko-kedungbanteng',
    name: 'Posko Tanggap Banjir Kedungbanteng',
    shortName: 'Posko Kedungbanteng',
    district: 'Tanggulangin',
    kind: 'flood_post',
    lat: -7.5085,
    lng: 112.7245,
    addressHint: 'Balai Desa Kedungbanteng, Kec. Tanggulangin',
    description: 'Dapur umum dan posko siaga genangan tahunan untuk warga serta keluarga siswa terdampak banjir.',
    focusTag: 'siaga_banjir',
    elevationMeters: 255,
    tiers: buildPantryTiers('kedungbanteng', 112.7245, -7.5085, 1.08, 12)
  },
  {
    id: 'hub-posko-banjarasri',
    name: 'Posko Gizi & Warga Banjarasri',
    shortName: 'Posko Banjarasri',
    district: 'Tanggulangin',
    kind: 'flood_post',
    lat: -7.5005,
    lng: 112.7358,
    addressHint: 'Desa Banjarasri, Kec. Tanggulangin',
    description: 'Titik distribusi nasi lauk siap santap bagi warga terdampak penurunan muka tanah dan genangan musiman.',
    focusTag: 'siaga_banjir',
    elevationMeters: 235,
    tiers: buildPantryTiers('banjarasri', 112.7358, -7.5005, 0.96, -10)
  },
  {
    id: 'hub-posko-taman',
    name: 'Posko Kader Posyandu Taman',
    shortName: 'Posyandu Taman',
    district: 'Taman',
    kind: 'pantry',
    lat: -7.3522,
    lng: 112.6952,
    addressHint: 'Sepanjang & Geluran, Kec. Taman',
    description: 'Sentra pemulihan gizi anak dan keluarga rentan di koridor barat daya Surabaya–Sidoarjo.',
    focusTag: 'balita_stunting',
    elevationMeters: 225,
    tiers: buildPantryTiers('taman', 112.6952, -7.3522, 0.95, 6)
  },
  {
    id: 'hub-posko-buduran',
    name: 'Panti Lansia & Dapur Komunitas Buduran',
    shortName: 'Panti Buduran',
    district: 'Buduran',
    kind: 'pantry',
    lat: -7.4235,
    lng: 112.7242,
    addressHint: 'Banjarkemantren, Kec. Buduran',
    description: 'Panti sosial lansia dan keluarga pekerja harian yang memprioritaskan makanan lunak dan bergizi.',
    focusTag: 'lansia_dhuafa',
    elevationMeters: 230,
    tiers: buildPantryTiers('buduran', 112.7242, -7.4235, 0.98, 4)
  },
  {
    id: 'hub-tpa-jabon',
    name: 'TPA Griyo Mulyo Jabon',
    shortName: 'TPA Jabon (15m)',
    district: 'Jabon',
    kind: 'landfill',
    lat: -7.5545,
    lng: 112.7685,
    addressHint: 'Tambak Kalisogo, Kec. Jabon',
    description: 'Tempat Pemrosesan Akhir Kabupaten Sidoarjo (~550–600 ton sampah/hari, gunungan 15–25m, 59% organik). Setiap paket yang diselamatkan mencegah limbah berakhir di sini.',
    elevationMeters: 320,
    tiers: buildLandfillTiers('jabon', 112.7685, -7.5545)
  }
];

export const SIDOARJO_HUBS_MAP: Record<string, LocationHub> = Object.fromEntries(
  SIDOARJO_HUBS.map((hub) => [hub.id, hub])
);

export const PANTRY_HUBS: LocationHub[] = SIDOARJO_HUBS.filter(
  (hub) => hub.kind === 'pantry' || hub.kind === 'flood_post'
);

export const DONOR_HUBS: LocationHub[] = SIDOARJO_HUBS.filter(
  (hub) => hub.kind !== 'landfill'
);
