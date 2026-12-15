# Product Requirement Document (PRD) — Ojo Mubazir

## I. Metadata & Ringkasan Eksekutif

| Atribut | Detail |
| :--- | :--- |
| **Nama Proyek** | **Ojo Mubazir** — Platform Makanan Diskon & Berbagi Pangan Sidoarjo |
| **Link Aplikasi Web (Live)** | [https://webapp-ojo-mubazir.vercel.app](https://webapp-ojo-mubazir.vercel.app) |
| **Repository GitHub** | [https://github.com/Faralazu/webapp-ojo-mubazir](https://github.com/Faralazu/webapp-ojo-mubazir) |
| **Platform Target** | Responsive Web App (Desktop/Laptop & Mobile HP) |
| **Target Pengguna** | Masyarakat Umum, Pelaku Kuliner/UMKM, Relawan, Pengurus Panti/Posko, & Mitra CSR di Kabupaten Sidoarjo |
| **Status** | Terverifikasi & Siap Rilis Publik |
| **Tanggal** | 15 Desember 2026 |

**Elevator Pitch:**
Ojo Mubazir adalah aplikasi web publik berbasis peta lokasi interaktif yang menghubungkan makanan berlebih layak konsumsi dari pasar, warung, katering, toko roti, dan acara warga di Kabupaten Sidoarjo dengan pembeli **Makanan Diskon (hingga 60%)** serta panti asuhan atau posko banjir sebelum makanan kedaluwarsa dan berakhir di TPA Griyo Mulyo Jabon. Dilengkapi maskot lokal **Cak Udi** (Udang Windu Sidoarjo), unggah foto makanan asli dari browser, pendaftaran relawan kurir terbuka, prioritas masa kedaluwarsa (*TTL*), dan optimasi rute pengantaran *multi-stop*, setiap kilogram makanan yang terselamatkan tercatat langsung kontribusinya bagi warga lokal.

---

## II. Latar Belakang & Problem Statement

### 1. Masalah Utama di Kabupaten Sidoarjo (Berdasarkan Fakta & Laporan 2025–2026)
1. **Krisis Kapasitas TPA Griyo Mulyo Jabon & Dominasi Sampah Makanan:**
   - TPA Griyo Mulyo Jabon menerima sekitar **550–600 ton sampah per hari** (akumulasi mencapai **~200.000 ton sepanjang 2025**) dengan tinggi gunungan sampah mencapai **15–25 meter** dan sisa umur teknis diperkirakan tinggal **±6 tahun** jika pola angkut-buang tidak diubah ([Kompas Surabaya, Jan 2026](https://surabaya.kompas.com/read/2026/01/26/155908678/sampah-di-tpa-jabon-sidoarjo-capai-200-ribu-ton-sepanjang-2025); [Detik Jatim](https://www.detik.com/jatim/berita/d-8112776/gunungan-sampah-di-tpa-jabon-sidoarjo-capai-15-meter)).
   - Sekitar **59%** komposisi sampah di Sidoarjo merupakan **sampah organik dan sisa makanan** dari tingkat rumah tangga, pasar tradisional, serta sentra kuliner ([Riset UMSIDA](http://eprints.umsida.ac.id/13655/14/25%20Identifikasi%20Faktor%20PenyebabFoodWaste%20Rumah%20Tangga%20Di%20Sidoarjo.pdf)).
2. **Kontras Kerentanan Pangan & Situasi Darurat Lokal:**
   - Meski persentase kemiskinan Sidoarjo terendah di Jawa Timur (4,38% per Maret 2026), secara absolut masih terdapat **108.460 jiwa penduduk miskin** yang rentan dalam pemenuhan gizi harian ([Pemkab Sidoarjo, 2026](https://sidoarjokab.go.id/berita/kemiskinan-sidoarjo-terendah-se-jatim-bupati-subandi-minta-terus-perkuat-program-penanganan-1792722930)).
   - Selain panti sosial dan posko gizi balita/stunting, sejumlah wilayah rawan banjir tahunan seperti **Kedungbanteng dan Banjarasri (Tanggulangin)** serta **Candi** sering membutuhkan distribusi pangan siap saji cepat saat akses jalan tergenang ([Pemkab Sidoarjo BPBD](https://sidoarjokab.go.id/berita/pemkab-sidoarjo-petakan-kecamatan-rawan-banjir-siagakan-32-rumah-pompa-dan-tim-reaksi-cepat); [Kompas Surabaya, Nov 2025](https://surabaya.kompas.com/read/2025/11/24/222218878/banjir-kembali-rendam-sidoarjo-2-sekolah-terpaksa-belajar-daring)).
3. **Ketiadaan Infrastruktur Penyelamatan Berbatas Waktu (*Time-Critical Logistics*):**
   - Makanan siap santap dari warung, pasar, atau acara hanya aman dikonsumsi dalam hitungan **30 menit hingga 4 jam**. Tanpa pencocokan cepat antara titik makanan berlebih, pembeli/penerima, dan rute kurir terdekat, makanan layak konsumsi berakhir menjadi limbah organik di TPA Jabon.

### 2. Solusi yang Ditawarkan
Ojo Mubazir menyatukan **tiga mekanisme dalam satu peta lokasi Sidoarjo** yang mudah dipakai oleh masyarakat umum:
1. **Jalur Ganda Penyelamatan Pangan:**
   - **Bagikan Gratis ke Panti & Posko (Rp 0):** Makanan bergizi dari mitra donor/warga langsung diprioritaskan dan disalurkan gratis ke Panti Asuhan, Posko Gizi Balita, atau Posko Bencana Sidoarjo.
   - **Makanan Diskon (Hemat ~60%):** Makanan layak santap dari UMKM, toko roti, dan pasar dijual dengan harga diskon agar cepat habis sebelum toko tutup, memberi pemasukan kembali bagi pelaku usaha sekaligus membiayai pengantaran gratis.
2. **Portal Partisipasi Relawan Terbuka:** Siapa pun warga Sidoarjo dapat bergabung dalam hitungan detik sebagai relawan pengantar, mengambil rute *multi-stop* yang sudah dipersingkat otomatis, dan mendapatkan apresiasi yang transparan.
3. **Transparansi Dampak TPA Jabon & Kolaborasi CSR:** Setiap penyelamatan tercatat pada indikator pengurangan beban TPA Jabon dan emisi $\text{CO}_2\text{e}$, dilengkapi fitur *Traktir Bensin Relawan* dan kalkulator kontribusi CSR perusahaan industri di Sidoarjo.

---

## III. Target Pengguna, Persona Inti, Insentif Relawan & Model Bisnis

### 1. Profil Pengguna & Persona Inti (Publik Umum)
| Persona | Profil & Contoh di Sidoarjo | Kebutuhan Utama (Jobs-to-be-Done) |
| :--- | :--- | :--- |
| **Warga Pembeli Hemat** | Mahasiswa, pekerja pabrik/kantor, keluarga muda di Sidoarjo Kota, Waru, Gedangan, Taman. | Mendapatkan makanan layak & bergizi dengan diskon hingga 60% di sekitar lokasi saat ini dan mengambilnya cepat memakai kode QR. |
| **Mitra Donor & UMKM** | Pedagang Pasar Larangan/Krian/Porong, pemilik toko roti/katering, panitia acara, warga. | Membagikan makanan berlebih lengkap dengan foto aslinya dalam <15 detik agar tidak terbuang sia-sia, atau menjualnya dengan harga diskon sore. |
| **Relawan Pengantar** | Mahasiswa, anggota karang taruna, komunitas sosial, pengendara motor/sepeda lokal. | Mengambil antaran terdekat dengan rute paling singkat sebelum makanan basi, sambil menerima **Uang Bensin**, **Poin Jajan**, dan sertifikat jam sosial. |
| **Pengelola Posko & Panti** | Pengurus panti asuhan, kader posyandu/gizi, relawan dapur umum banjir Tanggulangin/Candi. | Mengajukan kebutuhan makanan spesifik (mis. lauk protein balita atau nasi siap santap banjir), memantau antaran menuju lokasi, dan mengonfirmasi penerimaan. |
| **Mitra CSR & Donatur Publik** | Perusahaan di kawasan industri SIER, Waru, Gedangan, Krian, Jabon, dan warga dermawan. | Menyumbang dana uang bensin relawan dan memantau laporan dampak penyelamatan pangan terukur (kg makanan, $\text{CO}_2\text{e}$, penerima terbantu). |

### 2. Skema Imbalan & Apresiasi Relawan (Berkelanjutan, Non-Gaji Tetap)
Agar operasional tetap berkelanjutan tanpa biaya gaji tetap bulanan, relawan menerima **Apresiasi Berbasis Pengantaran Terverifikasi**:
1. **Uang Bensin (`Rp 5.000 – Rp 15.000` per antaran):**
   - Dihitung otomatis dari jarak rute teroptimasi (`Rp 2.000/km`, minimal `Rp 5.000` dan batas wajar `Rp 15.000` per misi) setelah pengantaran dikonfirmasi tiba di panti/posko.
   - Didanai oleh komisi transaksi **Makanan Diskon** dan saldo **Bantu Bensin** publik/CSR.
2. **Poin Jajan (`1 kg pangan terselamatkan = 10 Poin Jajan`):**
   - Dapat ditukarkan langsung menjadi voucher belanja di warung mitra Sidoarjo atau paket data seluler.
3. **Porsi Makan Apresiasi Relawan (Opsional):**
   - Donatur dapat mencentang opsi `+1 porsi gratis untuk relawan` pada kiriman makanan berlebih.
4. **Sertifikat Jam Sosial Terverifikasi (`.txt`):**
   - Sistem mencatat total jam sosial, jumlah pengantaran, dan berat pangan yang berhasil diantar untuk diunduh sebagai bukti kontribusi di kampus maupun portofolio kerja.

### 3. Model Keberlanjutan Layanan (*Dual-Track Social Enterprise*)
Layanan untuk **Posko Gizi, Panti Asuhan, dan penerimaan donasi gratis selamanya 100% bebas biaya**. Operasional platform ditopang oleh 4 sumber pendanaan:
1. **Komisi Transaksi Makanan Diskon (12% per pesanan):**
   - Contoh: Paket makanan seharga normal `Rp 40.000` dijual diskon 60% menjadi `Rp 16.000`. Sebesar **88% (`Rp 14.080`) masuk ke warung/UMKM**, dan **12% (`Rp 1.920`) menjadi biaya operasional & subsidi uang bensin relawan**.
2. **Dukungan Sponsor CSR Perusahaan Industri:**
   - Perusahaan di kawasan industri Sidoarjo mendukung ratusan misi pengantaran ke panti/posko banjir melalui simulasi paket dukungan CSR dan mendapat laporan pengalihan sampah TPA Jabon serta pengurangan emisi $\text{CO}_2\text{e}$.
3. **Analitik Pengurangan Limbah Dapur (B2B Katering & Bakery):**
   - Pelacakan pola makanan berlebih harian guna membantu katering/bakery menekan pemborosan bahan baku.
4. **Patungan Mikro Warga ("Traktir Bensin Relawan"):**
   - Warga umum dapat ikut patungan nominal kecil (`Rp 10.000 – Rp 50.000`) langsung ke dana uang bensin relawan pengantar.

---

## IV. Ruang Lingkup Proyek (Scope Boundary)

### 1. In-Scope (Sudah Tersedia di Rilis Ini)
- **Beranda Publik & Maskot Cak Udi:** Landing page yang ramah untuk pengunjung awam dalam bahasa sehari-hari, dilengkapi tombol cepat 1-klik **`+ Bagi Makanan`**, kartu jalur cepat 2×2 berfoto nyata, dan maskot Udang Windu **Cak Udi** yang menyatu di tiap panel halaman.
- **Peta Lokasi Kabupaten Sidoarjo (`MapLibre GL JS`):** Peta jalan bebas watermark dengan ekstrusi bangunan 3D (pasar/sentra kuliner, panti/posko gizi-banjir, dan gunungan 3 lapis TPA Jabon), tombol `Mode 2.5D` / `Mode 3D`, serta tampilan peta vektor luring otomatis saat koneksi terbatas.
- **Etalase Makanan Diskon & Upload Foto Asli:** Filter kategori makanan, foto menu unik per hidangan, lightbox perbesar foto, upload foto langsung dari galeri perangkat dengan kompresi otomatis di browser, dan modal kode pengambilan QR.
- **Portal Relawan & Pengajuan Posko/Panti:** Pendaftaran relawan maupun akses akun demo, radar rute *multi-stop*, pembaruan status pengantaran satu klik, penukaran Poin Jajan, penarikan Uang Bensin, unduh sertifikat `.txt`, pengajuan kebutuhan posko, dan patungan bensin publik.
- **Mesin Optimasi & Penyegaran Data Otomatis:** *Binary Min-Heap* prioritas kedaluwarsa, *Bipartite Matching* Donor ↔ Posko, *Nearest-Neighbor + 2-Opt* penyusun rute pengantaran, *Live Spoilage Countdown*, dan penyegaran otomatis batch contoh kedaluwarsa tanpa menghapus interaksi pengguna.
- **Responsivitas Penuh Desktop & Mobile:** Tampilan nyaman di layar laptop (`≥ 1024px`) maupun ponsel (`360px – 430px`) tanpa *horizontal overflow* dan dengan area sentuh minimal `44×44 px`.

### 2. Out-of-Scope (Bukan Bagian dari Rilis Web Saat Ini)
- Elemen permainan (game), gaya visual pixel art, ataupun fitur debug internal.
- Pemrosesan transaksi perbankan/QRIS uang asli dan verifikasi KTP berbasis OCR (alur pembayaran pesanan dan pencairan uang bensin berjalan sebagai simulasi interaktif lengkap dengan kode QR & catatan kas transparan).
- Aplikasi native terpisah untuk Android APK atau iOS IPA.

---

## V. Alur Pengguna & Inventaris Layar

### 1. Alur Utama Pengguna
- **Pembeli Makanan Diskon:** `Buka Beranda / Makanan Diskon -> Filter Kategori & Cek Sisa Waktu -> Klik "Pesan sekarang" -> Pilih Porsi & Nama -> Terima Kode Ambil QR (88% Warung / 12% Uang Bensin Relawan).`
- **Donor / Penjual Makanan:** `Klik tombol 1-klik "+ Bagi Makanan" -> Pilih Jalur (Gratis Panti vs Jual Diskon 60%) & Lokasi -> Unggah Foto Makanan Asli -> Isi Porsi & Batas Aman -> Terbitkan ke Peta Lokasi & Etalase.`
- **Relawan Pengantar:** `Buka Tab Relawan -> Daftar Cepat atau Pakai Akun Demo -> Pilih Antaran Multi-Stop Terdekat -> Klik "Ambil antaran" -> "Sudah diambil" -> "Sudah sampai di tujuan" -> Uang Bensin, Poin Jajan, & Jam Sosial Bertambah.`
- **Pengelola Posko & Donatur Publik:** `Buka Tab Posko & Dampak -> Ajukan Kebutuhan Panti/Posko Banjir atau Klik "Traktir Bensin Relawan" -> Pantau Dampak Pengurangan Beban TPA Jabon.`

### 2. Inventaris Layar Utama
| Nama Layar | Tujuan Layar | Komponen UI Utama |
| :--- | :--- | :--- |
| **1. Beranda (Landing Page)** | Memperkenalkan fungsi **Ojo Mubazir** dalam hitungan detik bagi pengunjung umum. | Panel Hero dengan tombol 1-klik **`Bagi Makanan`**, `Cari Makanan Diskon`, `Lihat Peta Lokasi`, maskot **Cak Udi**, kartu metrik live, grid 2×2 berfoto, pratinjau 3 menu diskon, 3 langkah cara kerja, dan fakta sampah Sidoarjo. |
| **2. Makanan Diskon** | Memberi warga akses cepat memesan makanan layak santap diskon ~60%. | Banner header dengan **Cak Udi**, filter 5 kategori, kartu foto tiap menu dengan hitung mundur & tombol perbesar foto, modal pesan dengan kode QR, serta riwayat pesanan. |
| **3. Peta Lokasi** | Menampilkan sebaran pasar, warung, posko banjir, rute kurir, dan TPA Jabon di peta Sidoarjo. | Kanvas `MapLibre GL JS` (*OpenFreeMap Positron*) + fallback vektor 2.5D, strip panduan **Cak Udi**, filter (`Semua`, `Makanan diskon`, `Donasi panti`), panel detail lokasi saat gedung diklik, dan *bottom sheet* di HP. |
| **4. Portal Relawan** | Pintu masuk partisipasi relawan pengantar dan pelacakan imbalan. | Banner pendaftaran dengan **Cak Udi**, profil relawan aktif (`Uang Bensin`, `Poin Jajan`, `Jam Sosial`), penukar voucher poin, radar antaran multi-stop, serta unduh sertifikat jam sosial `.txt`. |
| **5. Posko & Dampak** | Menyatukan portal pengajuan panti/posko dengan transparansi dampak dan dukungan publik/CSR. | Header foto berbagi makanan bersama **Cak Udi**, sub-tab `Posko & Panti Warga` dan `Dampak & Bantu Bensin`, form pengajuan posko, tombol `Traktir Bensin Relawan`, dan kalkulator CSR. |
| **6. Modal Bagi Makanan** | Form unggah makanan berlebih <15 detik lengkap dengan upload foto asli. | Pilihan jalur (`Bagikan Gratis` vs `Jual Diskon 60%`), lokasi Sidoarjo, unggah & kompresi foto dari perangkat, batas aman konsumsi, serta estimasi berat & pengurangan beban TPA. |

---

## VI. Kebutuhan Fungsional & Aturan Bisnis (MoSCoW)

| ID Fitur | Prioritas | Nama Fitur & User Story | Kriteria Keberhasilan |
| :--- | :--- | :--- | :--- |
| `F-01` | Must Have | **Peta Lokasi Sidoarjo & Bangunan 3D:** Pengunjung dapat melihat sebaran titik pangan, panti/posko, rute antaran, dan TPA Jabon di Sidoarjo. | 1. Menampilkan minimal 13 lokasi nyata Sidoarjo dengan ekstrusi bangunan berwarna.<br>2. Klik lokasi membuka daftar makanan dan kebutuhan panti terkait.<br>3. Otomatis beralih ke mode vektor 2.5D jika peta jalan gagal dimuat. |
| `F-02` | Must Have | **Pendaftaran & Dompet Apresiasi Relawan:** Warga dapat bergabung sebagai relawan, melihat saldo Uang Bensin, Poin Jajan, dan mengunduh sertifikat. | 1. Form ringkas (nama, kecamatan, kendaraan) + tombol masuk akun demo 1 klik.<br>2. Selesai mengantar otomatis menambah Uang Bensin, Poin Jajan, & Jam Sosial.<br>3. Penarikan Uang Bensin, tukar poin voucher, dan unduh sertifikat `.txt` bekerja utuh. |
| `F-03` | Must Have | **Radar Antaran Multi-Stop & Pelacakan:** Relawan dapat mengambil rute pengantaran terdekat dan memperbarui status progresnya. | 1. Menampilkan urutan titik jemput → posko tujuan, total jarak (km), serta estimasi BBM.<br>2. Status bergerak satu arah: `Ambil antaran` → `Sudah diambil` → `Sudah sampai di tujuan`. |
| `F-04` | Must Have | **Unggah Makanan Berlebih & Foto Asli (<15 detik):** Warga/UMKM dapat mengunggah makanan berlebih lengkap dengan foto nyata. | 1. Validasi jumlah porsi (`1–500`), batas aman (`20–360 menit`), dan tipe gambar aman (JPEG/PNG/WebP dikompresi otomatis).<br>2. Makanan terunggah langsung muncul di etalase/peta/daftar antaran. |
| `F-05` | Must Have | **Etalase Makanan Diskon & Kode QR:** Warga dapat memesan paket diskon dan menunjukkan kode QR saat mengambil di lokasi. | 1. Hanya menampilkan makanan aktif (`portionsLeft > 0` dan sisa TTL `>= 10 menit`).<br>2. Memesan mengurangi stok secara atomik, menerbitkan kode QR, dan mencatat pembagian 88%/12%. |
| `F-06` | Must Have | **Portal Posko Gizi & Darurat Banjir:** Pengurus posko dapat mengirim permintaan kebutuhan makanan mendesak dan mengonfirmasi kedatangan. | 1. Pengajuan posko menaikkan prioritas pencocokan rute.<br>2. Tombol `Konfirmasi diterima` menandai permintaan terpenuhi. |
| `F-07` | Must Have | **Mesin Optimasi & Penyegaran Data:** Sistem memprioritaskan makanan cepat basi, menyusun rute terpendek, dan menjaga katalog tetap aktif. | 1. `UrgencyMinHeap` + `matchBatchesToPantries` + `optimizeCourierRoute` (2-Opt) + `reconcileSpoilage` berjalan deterministik.<br>2. `replenishExpiredSeedBatches` menyegarkan contoh makanan yang kedaluwarsa tanpa menghapus data unggahan maupun pesanan pengguna. |
| `F-08` | Should Have | **Penyimpanan Lokal Cepat & Sinkronisasi Antar Tab:** Perubahan data langsung terlihat antar tab browser dengan respons instan. | Menggunakan `localStorage` + `BroadcastChannel` antar tab secara otomatis serta mendukung konfigurasi adapter sinkronisasi lintas perangkat yang terpisah di layer service. |
| `F-09` | Should Have | **Dampak TPA Jabon & Bantu Bensin Publik:** Warga dan perusahaan dapat melihat dampak pengalihan sampah serta menyumbang bensin relawan. | Menampilkan total kilogram makanan terselamatkan, porsi tersalurkan, $\text{CO}_2\text{e}$ dicegah, tombol *Traktir Bensin Relawan*, dan kalkulator CSR. |
| `F-10` | Must Have | **Responsivitas Desktop/Mobile & Aksesibilitas:** Nyaman dipakai di laptop maupun HP tanpa elemen terpotong. | 0 *horizontal overflow* di `390px` maupun `1366px`, tombol minimal `44×44 px`, dan kontras teks memenuhi standar keterbacaan WCAG AA. |

---

## VII. Entitas Data & Metrik Keberhasilan

### Entitas Data Konseptual
1. **`LocationHub`**: Titik lokasi fisik di Sidoarjo (`id`, `name`, `district`, `kind`, koordinat, poligon bangunan, tinggi, fokus layanan).
2. **`SurplusBatch`**: Paket makanan berbatas waktu (`id`, `donorName`, `hubId`, `channel` [`donation` | `thrift`], kategori, porsi, berat, protein, kalori, harga normal, harga diskon, `expiresAt`, status, `imageUrl`).
3. **`VolunteerProfile`**: Profil relawan (`id`, `name`, `district`, `vehicle`, `bbmBalanceIdr`, `deltaPoints`, `socialMinutes`, `completedMissions`, `savedKg`).
4. **`RescueMission`**: Rute pengantaran *multi-stop* hasil optimasi (`id`, `stops[]`, `batchIds[]`, `targetHubId`, `status`, jarak mentah vs teroptimasi, uang bensin, poin).
5. **`PantryRequest`**, **`ThriftOrder`**, **`CsrPledge`**, **`VolunteerVoucher`**, dan **`ImpactLedger`**.

### Target Keberhasilan Rilis
- **Tingkat Penyelamatan Pangan:** `≥ 85%` makanan terunggah tersalurkan sebelum batas aman habis.
- **Efisiensi Rute Relawan:** Penghematan jarak rata-rata `≥ 20%` dibanding urutan jemput mentah melalui optimasi *2-Opt*.
- **Keamanan Pangan (`0%` Paket Kedaluwarsa):** Sistem selalu memblokir klaim dan pengantaran ketika sisa waktu aman di bawah 10 menit.
