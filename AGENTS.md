# AGENTS.md — Konstitusi Eksekusi Lumbung Delta

## 1. Perintah Terminal Utama (Windows PowerShell)
- Gunakan `npm.cmd` (bukan `npm` langsung agar tidak terblokir ExecutionPolicy PS1).
- `npm.cmd install` — Instalasi dependensi lokal (HANYA di `./node_modules`).
- `npm.cmd run dev` — Menjalankan server pengembangan Vite lokal.
- `npm.cmd run test` — Menjalankan seluruh unit test Vitest (`tests/*.test.ts`).
- `npm.cmd run build` — Typecheck TypeScript + build produksi Vite ke `dist/`.
- `npm.cmd run preview` — Menjalankan hasil build produksi untuk inspeksi/review.

## 2. Aturan Struktur & Single Source of Truth (SSOT)
- `src/types/domain.ts` — Satu-satunya tempat mendefinisikan tipe/interface entitas.
- `src/schemas/domainSchemas.ts` — Satu-satunya tempat skema validasi Zod.
- `src/data/sidoarjoHubs.ts` — Satu-satunya sumber koordinat, poligon 3D, dan metadata lokasi Sidoarjo.
- `src/engine/` — Pure TypeScript functions tanpa ketergantungan DOM/React agar selalu bisa diuji Vitest.
- `src/services/dispatchRepository.ts` — Seluruh mutasi state wajib melewati fungsi tervalidasi di modul ini.

## 3. Pantangan Teknis Keras (Do Not)
1. **DILARANG menginstal paket apa pun secara global** (`npm install -g` atau modifikasi folder luar `Project 4`).
2. **DILARANG mengubah `docs/PRD.md`, `docs/DESIGN.md`, atau `docs/SRD.md`** selama fase eksekusi tanpa konfirmasi pengguna.
3. **DILARANG menambah library UI/CSS/state baru** di luar daftar terkunci di `docs/SRD.md` Bagian II.
4. **DILARANG menyisipkan fitur game, pixel art, panel debug/X-Ray kelas, atau label placeholder AI-slop.**
5. **DILARANG membiarkan tombol/aksi menghasilkan state rusak:** wajib tangani loading, error spesifik, dan kondisi kosong.
6. **Aturan 2x Gagal / Blocker:** Jika verifikasi gagal dua kali atau asumsi dokumen bentrok dengan kenyataan teknis, hentikan improvisasi dan laporkan untuk peninjauan ulang.
7. **Wajib Verifikasi Lengkap:** Sebelum menyatakan selesai, seluruh unit test (`npm.cmd run test`), `npm.cmd run build`, dan **Self-Review Multi-Persona** pada viewport Desktop + Mobile wajib lulus bersih tanpa console error.
