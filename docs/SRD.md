# System Requirements Document (SRD) — Ojo Mubazir

## I. Metadata & Matriks Ketertelusuran

| Atribut | Detail |
| :--- | :--- |
| **Nama Sistem** | **Ojo Mubazir** Web Application (`webapp-ojo-mubazir`) |
| **Link Aplikasi Web (Live)** | [https://webapp-ojo-mubazir.vercel.app](https://webapp-ojo-mubazir.vercel.app) |
| **Repository GitHub** | [https://github.com/Faralazu/webapp-ojo-mubazir](https://github.com/Faralazu/webapp-ojo-mubazir) |
| **Pola Arsitektur** | Modular Client-First SPA + Cross-Tab Real-Time Sync Adapter (`localStorage` + `BroadcastChannel`, Extensible Realtime Transport) |
| **Status** | Terverifikasi & Siap Rilis Publik |
| **Versi Dokumen** | 2.0 (15 Desember 2026) |

### Matriks Ketertelusuran (PRD → DESIGN → SRD)
| ID PRD | Nama Fitur | Layar UI (`DESIGN.md`) | Modul Teknis & Entitas (`SRD.md`) |
| :--- | :--- | :--- | :--- |
| `F-01` | Peta Lokasi Sidoarjo & Bangunan 3D | Peta Lokasi & Beranda | `src/data/sidoarjoHubs.ts`, `src/components/map/Sidoarjo3DMap.tsx`, `SidoarjoIsometricFallback.tsx` |
| `F-02` | Registrasi & Apresiasi Relawan | Portal Relawan & Radar Misi | `registerVolunteer`, `redeemVolunteerPoints`, `withdrawVolunteerBbm`, `VolunteerPortal.tsx` |
| `F-03` | Radar Antaran Multi-Stop & Pelacakan | Portal Relawan & Peta Lokasi | `acceptMission`, `advanceMissionStep`, `src/engine/routeOptimizer.ts` |
| `F-04` | Unggah Makanan Berlebih & Foto Asli | Modal Bagi Makanan (`SurplusUploadModal`) | `createSurplusBatch`, `src/utils/imageHelper.ts`, `src/schemas/domainSchemas.ts` |
| `F-05` | Etalase Makanan Diskon & Kode QR | Etalase Makanan Diskon | `claimThriftBatch`, `markThriftOrderPickedUp`, `ThriftMarketplace.tsx`, `PickupPassModal.tsx` |
| `F-06` | Portal Posko Gizi & Darurat Banjir | Posko Warga & Dampak Bersama | `submitPantryRequest`, `confirmPantryDelivery`, `src/components/pantry/PantryPortal.tsx` |
| `F-07` | Mesin Optimasi & Penyegaran Seed | Bekerja otomatis di seluruh layar | `urgencyHeap.ts`, `bipartiteMatcher.ts`, `routeOptimizer.ts`, `spoilageMachine.ts`, `replenishExpiredSeedBatches` |
| `F-08` | Penyimpanan Cepat & Sinkronisasi Antar Tab | Sinkronisasi reaktif state aplikasi | `src/services/syncTransport.ts` (`LocalBroadcastTransport` & adapter sinkronisasi) |
| `F-09` | Dampak TPA Jabon & Bantu Bensin Publik | Posko & Dampak Bersama | `pledgeCsrSupport`, `src/components/impact/ImpactCsrView.tsx` |
| `F-10` | Responsivitas Desktop/Mobile & Aksesibilitas | Header 1-klik Desktop & Bottom Nav HP | `src/components/layout/AppShell.tsx`, `src/components/landing/LandingPage.tsx`, Tailwind CSS |

---

## II. Tech Stack & Struktur Modul

Seluruh dependensi diinstal **100% lokal di dalam `node_modules/` folder proyek** tanpa instalasi paket global apa pun.

| Layer | Teknologi & Versi Target | Aturan Penggunaan |
| :--- | :--- | :--- |
| **Runtime & Build** | Node.js `v24.21.0`, Vite `^6.0.0`, TypeScript `^5.7.0` | Strict mode (`"strict": true`, `"noUnusedLocals": true`). Jalankan via `npm.cmd`. |
| **UI Framework** | React `^19.0.0` + `react-dom` `^19.0.0` | Komponen fungsional dengan hooks terisolasi dan state terpusat. |
| **Styling** | Tailwind CSS `^3.4.17` + PostCSS | Memakai token warna & tipografi dari `DESIGN.md` di `tailwind.config.js` & `src/index.css`. |
| **Peta Lokasi** | `maplibre-gl` `^5.1.0` | Peta jalan *OpenFreeMap Positron* + ekstrusi bangunan 3D (`fill-extrusion`) + fallback vektor 2.5D SVG. |
| **State Management** | `zustand` `^5.0.0` | Satu store utama (`useLumbungStore`) terhubung ke `syncTransport` dan `dispatchRepository`. |
| **Validasi Input** | `zod` `^3.24.0` | Semua payload form & upload foto tervalidasi melalui `safeParse()`. |
| **Ikonografi** | `lucide-react` `^0.468.0` | Ikon UI konsisten (`strokeWidth={1.75}` / `{2}`). |
| **Testing** | `vitest` `^2.1.8` | Menguji deterministik seluruh modul `src/engine/`, skema Zod, dan penyegaran seed kedaluwarsa. |

---

## III. Arsitektur Sistem & Struktur Direktori (SSOT)

### Diagram Alur Data Aplikasi
```text
+-----------------------+       Zod Validation       +------------------------+
|  UI Views (React 19)  | -------------------------> |  Zustand Store         |
|  Desktop & Mobile     | <------------------------- |  (useLumbungStore)     |
+-----------------------+     Reactive Selectors     +------------------------+
                                                              |   ^
                                   Engine Optimization        |   | Snapshot Sync
                                   (Heap + Matching + 2-Opt)  v   |
                                                     +------------------------+
                                                     |   SyncTransport        |
                                                     |   (localStorage +      |
                                                     |    BroadcastChannel)   |
                                                     +------------------------+
```

### Struktur Direktori Proyek
```text
webapp-ojo-mubazir/
├── README.md
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
├── vite.config.ts
├── docs/
│   ├── PRD.md
│   ├── DESIGN.md
│   ├── SRD.md
│   └── screenshots/                  # 4 tangkapan layar aplikasi siap publikasi
├── public/
│   ├── favicon.svg
│   ├── logo.svg                      # Logo rantang Ojo Mubazir
│   └── images/                       # 12 foto editorial/hidangan + 4 PNG transparan maskot Cak Udi
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types/
│   │   └── domain.ts                 # SSOT seluruh TypeScript interfaces & enums
│   ├── schemas/
│   │   └── domainSchemas.ts          # SSOT seluruh skema validasi Zod (termasuk imageUrl)
│   ├── data/
│   │   ├── brandConfig.ts            # Konstanta nama merek, tagline, & path maskot Cak Udi
│   │   ├── sidoarjoHubs.ts           # SSOT koordinat nyata, poligon 3D, dan tinggi bangunan Sidoarjo
│   │   └── initialSeed.ts            # Data awal realistis Sidoarjo (Pasar, Panti, TPA Jabon)
│   ├── engine/
│   │   ├── geoUtils.ts               # Haversine distance & estimasi kecepatan lalu lintas Sidoarjo
│   │   ├── nutritionEstimator.ts     # Kalkulator kg, kalori, protein, dan CO2e per kategori
│   │   ├── urgencyHeap.ts            # Binary Min-Heap O(log n) berdasarkan TTL & risiko basi
│   │   ├── bipartiteMatcher.ts       # Pencocokan Donor <-> Posko berbobot urgensi & gizi
│   │   ├── routeOptimizer.ts         # Nearest-Neighbor + 2-Opt Local Search TSP
│   │   └── spoilageMachine.ts        # State machine TTL kadaluwarsa otomatis
│   ├── services/
│   │   ├── firebaseClient.ts         # Klien opsional Firebase RTDB bila variabel cloud dikonfigurasi
│   │   ├── syncTransport.ts          # Abstraksi SyncTransport (LocalBroadcastTransport + cloud adapter)
│   │   └── dispatchRepository.ts     # Seluruh aksi bisnis tervalidasi & atomik
│   ├── store/
│   │   └── useLumbungStore.ts        # Zustand store + ticker interval 1 detik
│   ├── utils/
│   │   ├── formatters.ts             # Pemformat rupiah, countdown harian, & fallback foto
│   │   └── imageHelper.ts            # Validasi tipe gambar & kompresi canvas Data URL (640px JPEG)
│   └── components/
│       ├── landing/                  # LandingPage editorial + maskot Cak Udi Hero
│       ├── layout/                   # AppShell, navigasi 5 tab Desktop/Mobile & tombol + Bagi Makanan
│       ├── map/                      # Sidoarjo3DMap (MapLibre GL), SidoarjoIsometricFallback, MapSidePanel
│       ├── donor/                    # SurplusUploadModal ("Bagikan Makanan Berlebih")
│       ├── thrift/                   # ThriftMarketplace, PickupPassModal
│       ├── volunteer/                # VolunteerPortal, CertificateModal
│       ├── pantry/                   # PantryPortal
│       └── impact/                   # PoskoAndImpactView, ImpactCsrView
└── tests/
    ├── engine.test.ts                # Unit test Min-Heap, Matching, 2-Opt, Spoilage, & Seed Replenish
    └── schemas.test.ts               # Unit test validasi Zod & repository edge cases
```

---

## IV. Desain State & Core Interfaces

### Core TypeScript Interfaces (`src/types/domain.ts`)
- `AppTab = 'home' | 'map' | 'thrift' | 'volunteer' | 'impact'`
- `HubKind = 'culinary_center' | 'market' | 'pantry' | 'flood_post' | 'landfill'`
- `FoodCategory = 'cooked_meal' | 'bakery' | 'produce' | 'protein_pack'`
- `SurplusChannel = 'donation' | 'thrift'`
- `BatchStatus = 'available' | 'assigned' | 'in_transit' | 'delivered' | 'expired'`
- `MissionStatus = 'open' | 'accepted' | 'picked_up' | 'delivered' | 'expired'`
- `VehicleType = 'motor' | 'sepeda' | 'mobil'`
- `PantryFocus = 'balita_stunting' | 'siaga_banjir' | 'lansia_dhuafa'`
- Entitas lengkap: `LocationHub`, `SurplusBatch` (mendukung `imageUrl?: string`), `VolunteerProfile`, `VolunteerVoucher`, `MissionStop`, `RescueMission`, `PantryRequest`, `ThriftOrder`, `CsrPledge`, `ImpactLedger`, `LumbungSnapshot`.

---

## V. Spesifikasi Kontrak Repository (`src/services/dispatchRepository.ts`)

Semua aksi mengembalikan hasil terstruktur `{ ok: true, data, snapshot } | { ok: false, errorCode, message }`:

1. **`createSurplusBatch(snapshot, rawInput, now)`**
   - Validasi Zod: `donorName` (2–60 char), `hubId` (valid hub), `channel`, `category`, `title` (3–80 char), `portions` (int `1..500`), `ttlMinutes` (int `20..360`), `originalPrice` (min `5000` jika `thrift`), `imageUrl` (opsional, maksimal 260.000 karakter Data URL / path gambar).
   - Output: Menghitung berat, nutrisi, harga diskon, menerbitkan batch ke katalog/peta, dan jika jalur `donation`, langsung memicu `runAutoDispatch()`.
2. **`registerVolunteer(snapshot, rawInput, now)`**
   - Validasi Zod: `name` (2–50 char), `district`, `vehicle` (`motor` | `sepeda` | `mobil`).
   - Output: Membuat `VolunteerProfile` baru atau mengaktifkan sesi relawan di `localStorage`.
3. **`claimThriftBatch(snapshot, rawInput, now)` & `markThriftOrderPickedUp(snapshot, orderId, now)`**
   - Validasi atomik: Pastikan batch berstatus `available`, `channel === 'thrift'`, `portionsLeft >= portions`, dan `(expiresAt - now) >= 10 * 60_000`.
   - Output: Mengurangi `portionsLeft`, mencatat `ThriftOrder` dengan pembagian `merchantShareIdr = 88%` dan `platformFeeIdr = 12%`, menerbitkan kode QR (`LD-XXXX`), dan mendukung konfirmasi pengambilan `reserved -> picked_up`.
4. **`acceptMission`, `advanceMissionStep`, `redeemVolunteerPoints`, & `withdrawVolunteerBbm`**
   - Mengunci misi untuk relawan terpilih (`open -> accepted -> picked_up -> delivered`), menambah saldo Uang Bensin, Poin Jajan (`10 poin/kg`), dan menit jam sosial; menukar poin menjadi kode voucher (`redeemVolunteerPoints`); serta mencatat penarikan saldo uang bensin (`withdrawVolunteerBbm`).
5. **`submitPantryRequest` & `confirmPantryDelivery`**
   - Memvalidasi kebutuhan panti/posko (`5..400` porsi), memicu penjadwalan rute ulang, dan mengonfirmasi penerimaan paket makanan.
6. **`runAutoDispatch(snapshot, now)` & `replenishExpiredSeedBatches(snapshot, freshSeed, now)`**
   - `runAutoDispatch` menjalankan alur `UrgencyMinHeap` → `matchBatchesToPantries` → `optimizeCourierRoute` tanpa mengganggu misi yang sudah diambil.
   - `replenishExpiredSeedBatches` menyegarkan batch contoh (`batch-seed-*`) yang kedaluwarsa atau sisa waktunya `< 15 menit` tanpa menyentuh unggahan pengguna, pesanan, relawan, voucher, maupun donasi CSR.
7. **`pledgeCsrSupport(snapshot, rawInput, now)`**
   - Mencatat kontribusi warga (`Traktir Bensin Relawan`) maupun sponsor CSR perusahaan dan menambah saldo `bbmFundPoolIdr`.

---

## VI. Logika Bisnis Inti, Algoritma, & Penanganan Edge Cases

### 1. `UrgencyMinHeap` (`src/engine/urgencyHeap.ts`)
- Implementasi struktur data **Binary Min-Heap** murni ($O(\log n)$ `push` & `pop`) untuk mengurutkan `SurplusBatch`:
  $$\text{HeapKey}(b) = \frac{\text{TTL}_{\text{menit}}(b)}{\text{RiskMultiplier}(b.\text{category}) \times \text{NutritionBoost}(b)}$$
  dengan `RiskMultiplier`: `cooked_meal = 1.45`, `protein_pack = 1.35`, `bakery = 1.05`, `produce = 0.90`.

### 2. `matchBatchesToPantries` (`src/engine/bipartiteMatcher.ts`)
- Mengevaluasi kecocokan antara batch dari `UrgencyMinHeap` dan permintaan panti/posko:
  - **Syarat Keras (*Hard Feasibility*):** Estimasi waktu tempuh (`distKm / 26 km/jam * 60 + 8 mnt buffer`) harus `< TTL_tersisa(b) - 10 menit`.
  - **Skor Kecocokan:**
    $$\text{Score}(b, p) = 40 \cdot \text{Urgency}(p) + 35 \cdot \text{NutritionMatch}(b, p.\text{focus}) + 25 \cdot \max\left(0, 1 - \frac{\text{distKm}}{18}\right)$$

### 3. `optimizeCourierRoute` (`src/engine/routeOptimizer.ts`)
- Menyusun urutan titik jemput $S = \{s_1, \dots, s_k\}$ menuju posko akhir $d$:
  1. Hitung jarak urutan mentah (`rawDistanceKm`).
  2. Susun rute awal menggunakan **Nearest-Neighbor**.
  3. Perbaiki sub-rute menggunakan **2-Opt Local Search** selama total jarak berkurang dan titik akhir tetap di posko tujuan $d$.
  4. Hitung Uang Bensin relawan `clamp(Math.round(optimizedDistanceKm * 2000), 5000, 15000)`.

### 4. `SpoilageStateMachine` (`src/engine/spoilageMachine.ts`)
- Berjalan di ticker 1 detik (evaluasi penuh tiap 5 detik): mengubah batch `available` atau `assigned` yang melewati `expiresAt` menjadi `expired` sehingga **0% makanan melewati batas aman konsumsi** ikut terdistribusikan.

### Tabel Penanganan Edge Cases
| Skenario Edge Case | Penanganan di Level Kode |
| :--- | :--- |
| **Tile peta eksternal lambat / offline** | `map.on('error')` + fallback otomatis menampilkan `SidoarjoIsometricFallback` interaktif beserta tombol `Mode 2.5D`. |
| **Data contoh di `localStorage` kedaluwarsa setelah sesi lama** | `replenishExpiredSeedBatches` saat `init()` dan `ticker` otomatis menyegarkan ulang batch contoh yang kedaluwarsa dengan mempertahankan seluruh data milik pengguna. |
| **Foto unggahan berukuran besar dari kamera HP** | `compressFoodPhotoToDataUrl` mengecilkan foto ke sisi terpanjang maksimal `640 px` (JPEG 78%) di canvas lokal sebelum divalidasi Zod (`≤ 260 KB`). |
| **Klik ganda tombol Pesan / Ambil Antaran** | Penguncian status atomik dan state tombol `disabled` selama eksekusi transaksi. |
| **Layar HP sempit (`390×844`)** | Bottom sheet peta responsif, tata letak 1 kolom adaptif, dan 0 *horizontal overflow* di seluruh 5 halaman utama. |

---

## VII. Verifikasi Kualitas (`Vitest`, `Build`, & Inspeksi Browser)

1. **Unit & Integration Tests (`npm.cmd run test`):**
   - `14/14` test lulus penuh mencakup `UrgencyMinHeap`, `matchBatchesToPantries`, `optimizeCourierRoute`, `reconcileSpoilage`, `replenishExpiredSeedBatches`, dan validasi skema Zod (`domainSchemas.ts`).
2. **Typecheck & Production Build (`npm.cmd run build`):**
   - `tsc --noEmit && vite build` lulus bersih dengan `strict: true` dan `noUnusedLocals: true`.
3. **Inspeksi Browser Desktop (`1366×768`) & Mobile (`390×844`):**
   - Terverifikasi 0 *console/page error*, 0 *broken image*, 0 *horizontal overflow*, keterbacaan teks & kontras, serta penempatan maskot **Cak Udi** transparan yang menyatu di seluruh 5 halaman utama.
