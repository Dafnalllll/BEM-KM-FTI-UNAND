# Portal & CMS Multi-Kabinet BEM KM FTI Universitas Andalas

Sistem website resmi **BEM KM FTI UNAND** berbasis **Next.js (App Router)**, **Tailwind CSS**, dan **Supabase** yang dirancang agar setiap kabinet baru dapat mengelola konten serta mengubah tampilan situs langsung dari panel admin tanpa menyentuh kode.

---

## Fitur Utama

- **Multi-Kabinet**: Mendukung banyak periode kabinet (`Draft`, `Aktif`, `Arsip`). Hanya 1 kabinet yang berstatus `Aktif` di situs publik, sedangkan kabinet lama otomatis menjadi arsip baca-saja (`/kabinet/{slug}`).
- **Pengaturan Tampilan Per Kabinet**: Ubah warna (dengan 6 preset + validasi kontras WCAG AA), jenis font, ukuran huruf, kelengkungan sudut, gaya kartu/navbar/hero, serta susunan seksi beranda tanpa rebuild.
- **Kalender FTI**: Kalender publik (FullCalendar: Bulan, Minggu, Agenda) dengan filter kategori & dinas, ekspor Google Calendar & `.ics`, serta acara `Internal` yang terisolasi dari publik.
- **Layanan Aspirasi Mahasiswa**: Formulir aspirasi publik dengan proteksi honeypot, Cloudflare Turnstile, rate-limit berbasis hash IP, lampiran ke bucket privat, kode pelacakan `ASP-YYYY-XXXXXX`, dan halaman lacak `/layanan/aspirasi/lacak`.
- **Hak Akses Berbasis Peran (RBAC)**: `SUPER_ADMIN`, `EDITOR_KONTEN`, `ASPIRASI_VIEWER`, dan `INTERNAL` yang ditegakkan oleh RLS Supabase dan middleware server.

---

## Panduan Setup Developer (Supabase + Vercel)

### 1. Buat Proyek Supabase & Jalankan Migrasi SQL
1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, lalu jalankan file migrasi secara berurutan dari folder `/supabase/migrations`:
   - `001_schema.sql` (membuat seluruh tabel, enum, indeks, dan view aman `public_events`)
   - `002_rls.sql` (mengaktifkan Row Level Security dan membuat bucket Storage `public-media` serta `aspirasi-attachments`)
   - `003_seed_vismayakriya.sql` (mengisi data awal **Kabinet Vismayakriya** sebagai kabinet `Aktif`)
3. Di menu **Authentication → Providers → Email**, nonaktifkan **Allow new users to sign up** agar pendaftaran publik tertutup (akun hanya dibuat oleh `SUPER_ADMIN`).

### 2. Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env.local` dan isi seluruh nilai dari dashboard Supabase & Cloudflare Turnstile:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(hanya untuk server, jangan pernah diekspos ke browser)*
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`
- `IP_HASH_SALT` (string acak panjang untuk hashing IP rate-limit aspirasi)
- `SEED_*` (email & kata sandi sementara untuk 4 akun peran awal)

### 3. Buat Akun Pengurus Awal & Jalankan Lokal
```bash
npm install
node scripts/seed-users.mjs
npm run dev
```

### 4. Deploy ke Vercel (Branch `cms-baru`)
1. Hubungkan repositori GitHub ke **Vercel**.
2. Pada **Settings → Git**, gunakan branch preview `cms-baru` terlebih dahulu (jangan merge ke `main` sebelum selesai uji coba).
3. Masukkan seluruh environment variables di **Settings → Environment Variables**.
4. Setelah teruji, sambungkan domain resmi pada **Settings → Domains**.

### 5. Menjalankan Pengujian Otomatis
```bash
npm test
npm run build
```

---

## Panduan Pengurus (Non-Programmer): Cara Membuat Kabinet Baru & Mengubah Tampilan

### A. Cara Masuk ke Panel Pengurus
1. Klik tombol **Login Pengurus** di kanan atas navbar atau di bagian bawah footer.
2. Masuk menggunakan email dan kata sandi yang diberikan oleh Admin.
3. Jika baru pertama kali masuk, sistem akan meminta Anda mengganti kata sandi demi keamanan.

### B. Cara Membuat Kabinet Baru (Pergantian Periode)
1. Masuk sebagai **Super Admin**, lalu buka menu **Kabinet** di sidebar kiri.
2. Klik **Buat Kabinet Baru**.
3. Isi **Nama Kabinet**, **Slug URL** (otomatis terisi), **Periode**, dan **Tagline**.
4. Centang opsi **Salin daftar Dinas & Biro** dan **Salin pengaturan tampilan** jika ingin memakai struktur dasar kabinet sebelumnya sebagai titik awal (staf, proker, dan galeri tetap dimulai kosong).
5. Kabinet baru akan tersimpan sebagai **Draft**. Gunakan pemilih **Kabinet** di bilah atas untuk mengisi profil, dinas, staf, program kerja, dan galeri kabinet baru.
6. Jika seluruh konten siap tayang, buka menu **Kabinet** lalu klik **Aktifkan** pada kabinet baru. Kabinet lama akan otomatis berpindah ke status **Arsip** (tetap bisa dilihat di `/kabinet/{slug}` namun terkunci baca-saja).

### C. Cara Mengubah Tampilan Website Tanpa Kode
1. Buka menu **Pengaturan Tampilan** di sidebar admin.
2. Pilih salah satu **Preset Warna** (misalnya *Biru Lembut*, *Hijau Sage*, *Ungu Lavender*, dll.) atau sesuaikan warna satu per satu menggunakan pemilih warna.
3. Pastikan indikator di bagian atas menunjukkan warna memenuhi standar keterbacaan **WCAG AA** (sistem akan otomatis memblokir penyimpanan jika teks terlalu redup).
4. Atur **Jenis Font**, **Ukuran Teks**, **Kelengkungan Sudut**, **Gaya Kartu**, **Gaya Navbar**, dan **Gaya Hero Beranda** sambil melihat **Pratinjau Langsung** di sisi kanan.
5. Centang atau ubah urutan **Susunan Seksi Beranda** sesuai kebutuhan.
6. Klik **Simpan Tampilan** — perubahan akan langsung tampil di website publik tanpa perlu deploy ulang.
