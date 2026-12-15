# Design Specification (DESIGN.md) — Ojo Mubazir (Sidoarjo)

## 1. Arah Visual & Karakter Produk (*Subject-Grounded Design*)

**Ojo Mubazir** adalah platform layanan komunitas dan pangan warga Kabupaten Sidoarjo — ramah, praktis, mudah dipahami warga awam, dan bukan game ataupun katalog SaaS generik. Desainnya berakar pada karakter **Peta Atlas Delta Pesisir Siang Hari (*Daylight Delta Cartographic Atlas*)**: permukaan terang yang bersih, kontras tinggi, nyaman dibaca di luar ruangan saat mengantar makanan, serta hangat berkat kehadiran maskot lokal **Cak Udi** (Udang Windu Sidoarjo).

**Pusat Visual Aplikasi:**
1. **Beranda dengan Maskot Cak Udi & Tombol 1-Klik `+ Bagi Makanan`:** Pengunjung langsung memahami tujuan aplikasi dalam hitungan detik melalui foto aksi warga Sidoarjo, maskot transparan Cak Udi yang menonjol di panel Hero, serta kotak 2×2 berfoto untuk langsung memilih aksi.
2. **Peta Lokasi Kabupaten Sidoarjo Interaktif:** Menampilkan bangunan 3D **Pasar & Sentra Kuliner** (Pasar Larangan, Sentra Kuliner Gading Fajar, Pasar Krian, Pasar Gedangan, Pasar Porong, Kuliner Waru), **Panti & Posko Gizi/Banjir** (Kedungbanteng, Banjarasri, Taman, Buduran, Candi), serta **Gunungan 3 Lapis TPA Griyo Mulyo Jabon** dengan garis rute pengantaran di antara titik-titik tersebut.

---

## 2. Sistem Token Desain & Aset Visual

### A. Palet Warna Bernama
| Token Nama | Hex | Peran & Makna Fungsional |
| :--- | :--- | :--- |
| `Delta Canvas` | `#F4F7F6` | Latar dasar aplikasi & kanvas netral sejuk khas perairan delta. |
| `Atlas White` | `#FFFFFF` | Permukaan panel operasional, *bottom sheet* HP, dan kartu aktif dengan batas tegas `1px solid #D5E0DD`. |
| `Delta Pine` / `Estuary Teal` | `#0A3D38` / `#0D5C54` | Warna utama merek, panel Hero, aksi primer (*Bagi Makanan*, *Pesan sekarang*, *Ambil antaran*), dan bangunan Posko/Panti. |
| `Turmeric Amber` | `#C88212` / `#D98A1A` | Tombol utama `+ Bagi Makanan`, penanda **Makanan Diskon**, bangunan Pasar & Sentra Kuliner, serta lencana hemat. |
| `Cinnabar Urgent` | `#BA3228` | Penanda batas waktu mendesak (`< 45 menit`), status darurat posko banjir, dan kontur TPA Jabon. |
| `Delta Ink` / `Silt Muted` | `#142220` / `#516460` | Teks utama kontras tinggi (`> 12:1`) dan teks pendukung (`> 5.5:1`, lulus WCAG AA). |

### B. Tipografi, Sudut Elemen, & Aset Visual
- **Pasangan Huruf Editorial & Harian:** **`Bricolage Grotesque`** (`600/700/800`) untuk judul Hero dan kepala seksi, dipadukan **`Plus Jakarta Sans`** (`400/500/600/700`) untuk teks harian yang mudah dibaca di Desktop maupun HP.
- **Sudut Elemen Tegas & Proporsional:** Menggunakan sudut lembut-tegas (`rounded`, `rounded-md`, `rounded-lg`) pada seluruh tombol dan kartu agar terasa kokoh seperti papan informasi layanan sipil (menghindari sudut membulat berlebihan).
- **Sistem Aset Visual (`public/`):**
  - **Logo Rantang (`public/logo.svg` & `public/favicon.svg`):** Emblem rantang makanan berwarna `#0A3D38`, `#D98A1A`, `#FFFDF8`, dan `#7AC2B6`.
  - **4 Pose Maskot PNG Transparan (`public/images/mascot-*.png`):** `mascot-landing.png`, `mascot-diskon.png`, `mascot-relawan.png`, dan `mascot-posko.png` yang menyatu langsung dengan panel Hero, banner Makanan Diskon, panduan Peta Lokasi, profil Relawan, dan kartu Posko & Dampak.
  - **12 Foto Editorial & Menu Nyata (`public/images/*.jpg`):** `hero-sidoarjo-rescue.jpg`, `volunteer-community.jpg`, `pantry-sharing.jpg`, serta 9 foto menu makanan Indonesia yang unik (`food-cooked-meal.jpg`, `food-rice-bowl.jpg`, `food-protein.jpg`, `food-bakery.jpg`, `food-produce.jpg`, `food-nasi-kotak.jpg`, `food-soto.jpg`, `food-ikan-tongkol.jpg`, `food-roti-susu.jpg`).
- **Angka Operasional:** Timer hitung mundur, berat `kg`, jarak `km`, dan nominal `Rp` menggunakan **`tabular-nums`** agar stabil dan sejajar.

### C. Spesifikasi Peta Lokasi Sidoarjo (`MapLibre GL JS`)
1. **Basemap & Kamera Awal:** Memakai *OpenFreeMap Positron* (bebas watermark/API key) dengan pusat di Kabupaten Sidoarjo (`lng: 112.7183, lat: -7.4580`), *zoom*: `11.7`, *pitch*: `50°`, *bearing*: `-14°`, lengkap dengan kontrol **`Reset`** dan toggle **`Mode 2.5D` ↔ `Mode 3D`**.
2. **Ekstrusi Bangunan 3D:** Bangunan pasar & sentra kuliner berwarna `Turmeric Amber`, panti & posko berwarna `Estuary Teal`, serta TPA Griyo Mulyo Jabon berupa 3 lapis terasering berwarna `Cinnabar Urgent`, terhubung dengan garis putus-putus rute pengantaran relawan.
3. **Fallback Luring 2.5D:** Jika WebGL atau jaringan peta jalan tidak tersedia, `SidoarjoIsometricFallback` otomatis aktif menampilkan peta vektor isometrik interaktif Sidoarjo beserta jalur Sungai Porong & arteri kota.

---

## 3. Tata Letak Responsif & Aturan Penulisan Antarmuka

- **Desktop (`≥ 1024px`):** Header ringkas berisi logo `Ojo Mubazir`, 5 tab (`Beranda`, `Makanan Diskon`, `Peta Lokasi`, `Relawan`, `Posko & Dampak`), serta tombol cepat 1-klik **`+ Bagi Makanan`** di kanan atas. Halaman Peta Lokasi memakai *split-view* peta + panel daftar/detail, sedangkan halaman lainnya memakai grid 2–3 kolom yang lapang.
- **Mobile (`360px – 430px`):** Header ringkas dengan tombol **`+ Bagi Makanan`**, navigasi bawah 5 tab dengan target sentuh minimal `44×44 px`, dan *bottom sheet* yang dapat dibuka-tutup di Peta Lokasi tanpa menyebabkan *horizontal overflow*.
- **Bahasa Antarmuka:** Mengutamakan bahasa sehari-hari warga Indonesia (*Ojo Mubazir*, *Makanan Diskon*, *Peta Lokasi*, *Bagi Makanan*, *Uang Bensin*, *Poin Jajan*) sehingga mudah dipahami oleh pengguna baru tanpa istilah teknis yang membingungkan.
