-- ============================================================================
-- BEM KM FTI UNAND - Multi-Cabinet CMS Schema
-- Migration 001: Core Tables, Constraints, Indexes, & Public-Safe Views
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
DO $$ BEGIN
  CREATE TYPE kabinet_status AS ENUM ('Draft', 'Aktif', 'Arsip');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE publish_status AS ENUM ('Draft', 'Published');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE dinas_jenis AS ENUM ('Dinas', 'Biro');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE proker_status AS ENUM ('Akan Datang', 'Berjalan', 'Terlaksana');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE event_kategori AS ENUM ('Akademik', 'Kegiatan BEM', 'Himpunan/UKM', 'Libur', 'Lainnya');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE event_visibility AS ENUM ('Publik', 'Internal');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE aspirasi_status AS ENUM ('Baru', 'Diproses', 'Ditindaklanjuti', 'Selesai', 'Ditolak');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'EDITOR_KONTEN', 'ASPIRASI_VIEWER', 'INTERNAL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. Kabinets
CREATE TABLE IF NOT EXISTS kabinets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  periode TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  visi TEXT DEFAULT '',
  misi JSONB NOT NULL DEFAULT '[]'::jsonb,
  filosofi JSONB NOT NULL DEFAULT '{}'::jsonb,
  struktur_image_url TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  hero_image_url TEXT DEFAULT '',
  stats JSONB NOT NULL DEFAULT '[]'::jsonb,
  status kabinet_status NOT NULL DEFAULT 'Draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hanya SATU kabinet yang boleh berstatus 'Aktif'
CREATE UNIQUE INDEX IF NOT EXISTS one_active_kabinet_idx
  ON kabinets (status)
  WHERE status = 'Aktif';

-- 2. Cabinet Themes (Pengaturan Tampilan per Kabinet)
CREATE TABLE IF NOT EXISTS cabinet_themes (
  kabinet_id UUID PRIMARY KEY REFERENCES kabinets(id) ON DELETE CASCADE,
  preset_name TEXT NOT NULL DEFAULT 'Biru Lembut',
  color_primary TEXT NOT NULL DEFAULT '#4F7CAC',
  color_primary_dark TEXT NOT NULL DEFAULT '#355C85',
  color_primary_light TEXT NOT NULL DEFAULT '#DCE8F4',
  color_accent TEXT NOT NULL DEFAULT '#E3B873',
  color_page_bg TEXT NOT NULL DEFAULT '#F3F6FA',
  color_alt_bg TEXT NOT NULL DEFAULT '#E8EEF5',
  color_card_bg TEXT NOT NULL DEFAULT '#FBFCFE',
  color_footer_bg TEXT NOT NULL DEFAULT '#DCE8F4',
  color_heading_text TEXT NOT NULL DEFAULT '#1F3347',
  color_body_text TEXT NOT NULL DEFAULT '#3D5166',
  font_family TEXT NOT NULL DEFAULT 'Poppins',
  font_size_scale TEXT NOT NULL DEFAULT 'Normal',
  corner_radius TEXT NOT NULL DEFAULT 'Sedang',
  card_style TEXT NOT NULL DEFAULT 'Bergaris',
  navbar_style TEXT NOT NULL DEFAULT 'Putih solid',
  hero_style TEXT NOT NULL DEFAULT 'Foto penuh dengan overlay',
  overlay_opacity NUMERIC(3,2) NOT NULL DEFAULT 0.55,
  footer_style TEXT NOT NULL DEFAULT 'Terang',
  button_style TEXT NOT NULL DEFAULT 'Solid',
  sections_config JSONB NOT NULL DEFAULT '[
    {"key":"values","label":"Nilai Pokok","enabled":true,"order":1},
    {"key":"stats","label":"Statistik Kabinet","enabled":true,"order":2},
    {"key":"leaders","label":"Kata Sambutan Pimpinan","enabled":true,"order":3},
    {"key":"proker","label":"Program Kerja Unggulan","enabled":true,"order":4},
    {"key":"galeri","label":"Pratinjau Galeri","enabled":true,"order":5},
    {"key":"aspirasi","label":"Banner Aspirasi","enabled":true,"order":6},
    {"key":"ormawa","label":"Sinergi Ormawa","enabled":true,"order":7}
  ]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Dinas & Biro
CREATE TABLE IF NOT EXISTS dinas_biro (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  short_name TEXT NOT NULL,
  slug TEXT NOT NULL,
  jenis dinas_jenis NOT NULL DEFAULT 'Dinas',
  subjudul TEXT DEFAULT '',
  deskripsi TEXT DEFAULT '',
  visi TEXT DEFAULT '',
  misi JSONB NOT NULL DEFAULT '[]'::jsonb,
  ikon_url TEXT DEFAULT '',
  banner_url TEXT DEFAULT '',
  ketua_nama TEXT DEFAULT '',
  wakil_nama TEXT DEFAULT '',
  urutan INTEGER NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kabinet_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_dinas_kabinet ON dinas_biro(kabinet_id, urutan);

-- 4. Staff & Pimpinan Dinas
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  dinas_id UUID NOT NULL REFERENCES dinas_biro(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL DEFAULT 'Staf',
  is_leader BOOLEAN NOT NULL DEFAULT false,
  jurusan TEXT DEFAULT '',
  angkatan TEXT DEFAULT '',
  foto_url TEXT DEFAULT '',
  socials JSONB NOT NULL DEFAULT '{}'::jsonb,
  urutan INTEGER NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_staff_dinas ON staff(kabinet_id, dinas_id, urutan);

-- 5. Program Kerja
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  nama TEXT NOT NULL,
  slug TEXT NOT NULL,
  kategori TEXT DEFAULT 'Umum',
  deskripsi TEXT DEFAULT '',
  tanggal TEXT DEFAULT '',
  lokasi TEXT DEFAULT '',
  sasaran TEXT DEFAULT '',
  status_proker proker_status NOT NULL DEFAULT 'Akan Datang',
  dokumentasi_url TEXT DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT false,
  publish_status publish_status NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kabinet_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_programs_kabinet ON programs(kabinet_id, publish_status);

-- 6. Galeri (Albums & Photos)
CREATE TABLE IF NOT EXISTS gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  kategori TEXT DEFAULT 'Kegiatan',
  tanggal TEXT DEFAULT '',
  deskripsi TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  status publish_status NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  album_id UUID NOT NULL REFERENCES gallery_albums(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT DEFAULT '',
  urutan INTEGER NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_photos_album ON gallery_photos(kabinet_id, album_id, urutan);

-- 7. Ormawa (Himpunan & UKM)
CREATE TABLE IF NOT EXISTS ormawa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  short_name TEXT NOT NULL,
  slug TEXT NOT NULL,
  jenis TEXT NOT NULL DEFAULT 'Himpunan',
  scope TEXT DEFAULT '',
  deskripsi TEXT DEFAULT '',
  visi TEXT DEFAULT '',
  misi JSONB NOT NULL DEFAULT '[]'::jsonb,
  logo_url TEXT DEFAULT '',
  socials JSONB NOT NULL DEFAULT '{}'::jsonb,
  urutan INTEGER NOT NULL DEFAULT 0,
  status publish_status NOT NULL DEFAULT 'Published',
  UNIQUE (kabinet_id, slug)
);

-- 8. Menu Items & Site Settings
CREATE TABLE IF NOT EXISTS menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  parent_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
  urutan INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS site_settings (
  kabinet_id UUID PRIMARY KEY REFERENCES kabinets(id) ON DELETE CASCADE,
  nama_organisasi TEXT NOT NULL DEFAULT 'BEM KM FTI',
  subjudul_organisasi TEXT NOT NULL DEFAULT 'Universitas Andalas',
  logo_url TEXT DEFAULT '',
  favicon_url TEXT DEFAULT '',
  alamat TEXT DEFAULT 'Gedung PKM FTI UNAND, Kampus Limau Manis, Padang',
  email TEXT DEFAULT 'bemkmfti.unand@gmail.com',
  instagram_url TEXT DEFAULT '',
  sosmed JSONB NOT NULL DEFAULT '{}'::jsonb,
  footer_desc TEXT DEFAULT 'Lembaga eksekutif mahasiswa tertinggi Fakultas Teknologi Informasi Universitas Andalas.',
  footer_copyright TEXT DEFAULT '© 2026 BEM KM FTI Universitas Andalas.'
);

-- 9. Kalender FTI (Events)
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  judul TEXT NOT NULL,
  deskripsi TEXT DEFAULT '',
  mulai TIMESTAMPTZ NOT NULL,
  selesai TIMESTAMPTZ NOT NULL,
  lokasi TEXT DEFAULT '',
  kategori event_kategori NOT NULL DEFAULT 'Kegiatan BEM',
  link TEXT DEFAULT '',
  visibility event_visibility NOT NULL DEFAULT 'Internal',
  status publish_status NOT NULL DEFAULT 'Draft',
  internal_notes TEXT DEFAULT '',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_kabinet_dates ON events(kabinet_id, mulai, selesai);

-- Public-safe View (NEVER exposes created_by, internal_notes, or Internal events)
CREATE OR REPLACE VIEW public_events AS
SELECT
  e.id,
  e.kabinet_id,
  e.dinas_id,
  d.short_name AS dinas_nama,
  e.judul,
  e.deskripsi,
  e.mulai,
  e.selesai,
  e.lokasi,
  e.kategori,
  e.link
FROM events e
LEFT JOIN dinas_biro d ON d.id = e.dinas_id
JOIN kabinets k ON k.id = e.kabinet_id
WHERE e.visibility = 'Publik'
  AND e.status = 'Published'
  AND k.status IN ('Aktif', 'Arsip');

-- 10. Aspirasi Mahasiswa
CREATE TABLE IF NOT EXISTS aspirations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  tracking_code TEXT NOT NULL UNIQUE,
  nama_pengirim TEXT DEFAULT 'Anonim',
  kategori TEXT NOT NULL,
  subjek TEXT NOT NULL,
  pesan TEXT NOT NULL,
  attachment_path TEXT DEFAULT '',
  ip_hash TEXT NOT NULL,
  status aspirasi_status NOT NULL DEFAULT 'Baru',
  assigned_dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  internal_notes TEXT DEFAULT '',
  public_reply TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_aspirations_kabinet_status ON aspirations(kabinet_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_aspirations_ip_rate ON aspirations(ip_hash, created_at DESC);

-- 11. User Profiles (RBAC)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'INTERNAL',
  dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  must_change_password BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT DEFAULT '',
  action TEXT NOT NULL,
  target_type TEXT DEFAULT '',
  target_id TEXT DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
