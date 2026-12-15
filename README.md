# Ojo Mubazir — Makanan Diskon & Berbagi Pangan Sidoarjo

> **Makanan enak Sidoarjo, jangan berakhir di tempat sampah.**
> Platform web responsif (Desktop & Mobile) berbasis peta lokasi interaktif yang menghubungkan makanan berlebih layak santap dari pasar, warung, dan toko roti di Kabupaten Sidoarjo ke warga pembeli **Makanan Diskon (hingga 60%)** serta panti asuhan dan posko banjir sebelum kedaluwarsa.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-Peta_Lokasi-0D5C54?style=flat-square)](https://maplibre.org/)
[![Vitest](https://img.shields.io/badge/Vitest-14%2F14_Passed-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

- **Link Aplikasi Web (Live):** [https://webapp-ojo-mubazir.vercel.app](https://webapp-ojo-mubazir.vercel.app)
- **Repository GitHub:** [https://github.com/Faralazu/webapp-ojo-mubazir](https://github.com/Faralazu/webapp-ojo-mubazir)
- **Prasyarat Lokal:** Node.js `v20+` (diuji bersih pada `v24.21.0`) — tanpa instalasi paket global.

![Beranda Ojo Mubazir — Halaman Utama Berbagi Makanan Sidoarjo](docs/screenshots/01-landing-hero.png)

---

## Ringkasan Masalah & Solusi Lokal (Kabupaten Sidoarjo)

**Ojo Mubazir** berangkat dari paradoks nyata di Kabupaten Sidoarjo berdasarkan laporan media dan pemerintah daerah (2025–2026):

1. **Tekanan TPA Griyo Mulyo Jabon:** TPA Jabon menerima sekitar **550–600 ton sampah per hari** (~200.000 ton sepanjang 2025) dengan tinggi gunungan **15–25 meter**, sisa umur teknis ±6 tahun, dan sekitar **59% komposisinya berupa sampah organik serta sisa makanan** ([Kompas](https://surabaya.kompas.com/read/2026/01/26/155908678/sampah-di-tpa-jabon-sidoarjo-capai-200-ribu-ton-sepanjang-2025), [Detik Jatim](https://www.detik.com/jatim/berita/d-8112776/gunungan-sampah-di-tpa-jabon-sidoarjo-capai-15-meter), [UMSIDA](http://eprints.umsida.ac.id/13655/14/25%20Identifikasi%20Faktor%20PenyebabFoodWaste%20Rumah%20Tangga%20Di%20Sidoarjo.pdf)).
2. **Kerentanan Pangan & Posko Bencana:** Di sisi lain, masih terdapat **108.460 jiwa penduduk miskin** di Sidoarjo ([Pemkab Sidoarjo](https://sidoarjokab.go.id/berita/kemiskinan-sidoarjo-terendah-se-jatim-bupati-subandi-minta-terus-perkuat-program-penanganan-1792722930)), posko gizi balita, serta posko banjir tahunan di Tanggulangin dan Candi ([BPBD Sidoarjo](https://sidoarjokab.go.id/berita/pemkab-sidoarjo-petakan-kecamatan-rawan-banjir-siagakan-32-rumah-pompa-dan-tim-reaksi-cepat)).

**Cara Kerja Ojo Mubazir:**
- **Makanan Diskon (~60% Diskon):** Makanan layak santap dari warung atau toko roti dibeli warga dengan kode pengambilan QR. Sebesar **88% masuk ke warung/UMKM** dan **12% membiayai uang bensin relawan** untuk pengantaran donasi gratis.
- **Bagikan Gratis ke Panti & Posko (100% Gratis):** Makanan berlebih yang didonasikan langsung dipasangkan oleh mesin optimasi ke panti atau posko banjir terdekat lalu diantar oleh relawan.

---

## Tangkapan Layar Aplikasi

| Peta Lokasi Sidoarjo (13 Titik Nyata & Rute Kurir) | Etalase Makanan Diskon (Foto Menu Unik & Countdown) |
| :---: | :---: |
| ![Peta Lokasi Sidoarjo Ojo Mubazir](docs/screenshots/02-peta-3d-sidoarjo.png) | ![Etalase Makanan Diskon Ojo Mubazir](docs/screenshots/03-tebus-hemat.png) |

| Portal Relawan, Uang Bensin, & Daftar Antaran Multi-Stop |
| :---: |
| ![Portal Relawan Ojo Mubazir](docs/screenshots/04-relawan-dan-dampak.png) |

---

## Fitur Utama & Algoritma Inti

### 1. Fitur untuk Masyarakat Umum
- **Beranda Ramah Pengguna Baru:** Halaman pembuka dengan tombol 1-klik **`+ Bagi Makanan`** yang menonjol di header maupun Hero, kotak pilihan 2×2 berfoto (*Beli Makanan Diskon*, *Bagi Makanan Berlebih*, *Jadi Relawan Antar*, *Posko & Bantu Bensin*), serta maskot **Cak Udi** (Udang Windu arek Sidoarjo) yang menyatu hangat di setiap panel utama.
- **Peta Lokasi Kabupaten Sidoarjo (`MapLibre GL JS` + `Mode 2.5D`):** Bangunan 3D ter-ekstrusi untuk pasar/sentra kuliner, panti/posko gizi-banjir, dan gunungan 3 lapis **TPA Griyo Mulyo Jabon** dengan peta jalan *OpenFreeMap Positron* bebas watermark.
- **Etalase Makanan Diskon & Upload Foto Asli:** Pemesanan instan lengkap dengan kode ambil QR, upload & kompresi foto langsung di browser, lightbox pratinjau foto, dan pembagian hasil 88%/12%.
- **Portal Relawan Terbuka:** Pendaftaran cepat atau masuk instan akun demo, radar antaran *multi-stop*, pelacakan progres (`Ambil antaran` -> `Sudah diambil` -> `Sudah sampai di tujuan`), penarikan **Uang Bensin**, penukaran **Poin Jajan**, dan unduh sertifikat jam sosial `.txt`.
- **Posko & Dampak Bersama:** Pengajuan kebutuhan panti/posko banjir, tombol publik *Traktir Bensin Relawan*, dan kalkulator dukungan CSR perusahaan.
- **Penyegaran Data Otomatis:** Daftar makanan contoh diperbarui otomatis bila melewati batas waktu tanpa menghapus makanan yang diunggah pengguna, pesanan, relawan, maupun voucher tersimpan.

### 2. Mesin Algoritma (`src/engine/` & `src/services/`)
- **`UrgencyMinHeap` (`src/engine/urgencyHeap.ts`):** Binary Min-Heap ($O(\log n)$) untuk memprioritaskan makanan berdasarkan sisa waktu aman konsumsi dan tingkat risiko pembusukan kategori pangan.
- **`matchBatchesToPantries` (`src/engine/bipartiteMatcher.ts`):** *Urgency-Weighted Bipartite Matching* dengan syarat keras keamanan pangan ($\text{ETA} < \text{TTL} - 10\text{ menit}$) dan kesesuaian kebutuhan gizi posko.
- **`optimizeCourierRoute` (`src/engine/routeOptimizer.ts`):** *Nearest-Neighbor + 2-Opt Local Search* untuk menyusun rute jemput *multi-stop* paling singkat sebelum tiba di posko tujuan.
- **`reconcileSpoilage` (`src/engine/spoilageMachine.ts`):** Evaluasi otomatis batas aman konsumsi agar makanan melewati batas waktu tidak pernah dialokasikan.
- **`replenishExpiredSeedBatches` (`src/services/dispatchRepository.ts`):** Menyegarkan otomatis batch contoh yang kedaluwarsa saat sesi dimulai atau berjalan lama sambil menjaga data interaksi pengguna tetap utuh.

---

## Cara Menjalankan di Laptop (Lokal & Bersih)

Seluruh dependensi diinstal **hanya di dalam folder `./node_modules`** proyek ini (tidak menyentuh folder sistem/global).

```powershell
# 1. Masuk ke folder proyek dan instal dependensi lokal
npm.cmd install

# 2. Jalankan mode pengembangan (buka http://localhost:5173)
npm.cmd run dev

# 3. Jalankan seluruh unit test Vitest (14 skenario mesin & skema)
npm.cmd run test

# 4. Typecheck TypeScript dan build produksi ke folder dist/
npm.cmd run build

# 5. Jalankan hasil build produksi secara lokal
npm.cmd run preview
```

---

## Dokumentasi Lengkap & Arsitektur

- [Product Requirement Document (PRD)](docs/PRD.md) — Latar belakang data Sidoarjo, persona, skema apresiasi relawan, model monetisasi, dan daftar kebutuhan fungsional.
- [Design Specification (DESIGN.md)](docs/DESIGN.md) — Sistem warna, tipografi `Bricolage Grotesque` + `Plus Jakarta Sans`, rancangan bangunan peta, maskot Cak Udi, dan proporsi antarmuka.
- [System Requirements Document (SRD)](docs/SRD.md) — Arsitektur client-first, struktur direktori SSOT, skema data, kontrak repository, dan rincian algoritma.
