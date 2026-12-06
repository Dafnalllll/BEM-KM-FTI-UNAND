-- ============================================================================
-- BEM KM FTI UNAND - RESET TOTAL & SETUP LENGKAP (Schema + RLS + Storage + Seed + Extras)
-- Jalankan SELURUH isi file ini di Supabase SQL Editor untuk reset & setup bersih.
-- ============================================================================

-- LANGKAH 1: RESET SCHEMA PUBLIC
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;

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
  deskripsi TEXT DEFAULT '',
  visi TEXT DEFAULT '',
  misi JSONB NOT NULL DEFAULT '[]'::jsonb,
  filosofi_nama TEXT DEFAULT '',
  filosofi_detail JSONB NOT NULL DEFAULT '[]'::jsonb,
  logo_url TEXT DEFAULT '',
  hero_image_url TEXT DEFAULT '',
  struktur_image_url TEXT DEFAULT '',
  status kabinet_status NOT NULL DEFAULT 'Draft',
  stats JSONB NOT NULL DEFAULT '[]'::jsonb,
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
  slug TEXT NOT NULL,
  nama TEXT NOT NULL,
  nama_singkat TEXT NOT NULL,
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
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kabinet_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_dinas_kabinet ON dinas_biro(kabinet_id, urutan);

-- 4. Staff & Pimpinan Kabinet/Dinas
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL DEFAULT 'Staf',
  jurusan TEXT DEFAULT '',
  angkatan TEXT DEFAULT '',
  foto_url TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  is_kabinet_inti BOOLEAN NOT NULL DEFAULT false,
  urutan INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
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
  deskripsi TEXT DEFAULT '',
  tanggal TEXT DEFAULT '',
  lokasi TEXT DEFAULT '',
  status proker_status NOT NULL DEFAULT 'Akan Datang',
  dokumentasi_url TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kabinet_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_programs_kabinet ON programs(kabinet_id, is_published);

-- 6. Galeri (Albums & Photos)
CREATE TABLE IF NOT EXISTS gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  judul TEXT NOT NULL,
  slug TEXT NOT NULL,
  deskripsi TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  tanggal TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kabinet_id, slug)
);

CREATE TABLE IF NOT EXISTS gallery_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  album_id UUID NOT NULL REFERENCES gallery_albums(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT DEFAULT '',
  urutan INTEGER NOT NULL DEFAULT 0,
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
  is_published BOOLEAN NOT NULL DEFAULT true,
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
  nama_organisasi TEXT NOT NULL DEFAULT 'BEM KM FTI UNAND',
  subjudul_organisasi TEXT NOT NULL DEFAULT 'Fakultas Teknologi Informasi • Universitas Andalas',
  logo_url TEXT DEFAULT '',
  favicon_url TEXT DEFAULT '',
  email TEXT DEFAULT 'bemkmftiunand@gmail.com',
  telepon TEXT DEFAULT '',
  alamat TEXT DEFAULT 'Gedung Fakultas Teknologi Informasi, Kampus Universitas Andalas, Limau Manis, Padang',
  instagram_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  youtube_url TEXT DEFAULT '',
  tiktok_url TEXT DEFAULT '',
  teks_footer TEXT DEFAULT '© 2026 BEM KM FTI Universitas Andalas.'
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
  d.nama_singkat AS dinas_nama,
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
  nama TEXT DEFAULT 'Anonim',
  kategori TEXT NOT NULL,
  subjek TEXT NOT NULL,
  pesan TEXT NOT NULL,
  attachment_path TEXT,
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

-- 11. Profiles (RBAC)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'INTERNAL',
  dinas_id UUID REFERENCES dinas_biro(id) ON DELETE SET NULL,
  must_change_password BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT DEFAULT '',
  target_id TEXT DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================================================
-- BEM KM FTI UNAND - Multi-Cabinet CMS
-- Migration 002: Row Level Security (RLS) & Storage Buckets
-- ============================================================================

-- Helper functions (SECURITY DEFINER with explicit search_path)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_my_dinas_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT dinas_id FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_kabinet_publicly_readable(kid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.kabinets WHERE id = kid AND status IN ('Aktif', 'Arsip')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_kabinet_writable(kid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.kabinets WHERE id = kid AND status IN ('Draft', 'Aktif')
  );
$$;

-- Enable RLS on ALL tables
ALTER TABLE kabinets ENABLE ROW LEVEL SECURITY;
ALTER TABLE cabinet_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dinas_biro ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE ormawa ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE aspirations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. KABINETS
CREATE POLICY "kabinets_public_read" ON kabinets
  FOR SELECT USING (
    status IN ('Aktif', 'Arsip')
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "kabinets_admin_insert" ON kabinets
  FOR INSERT WITH CHECK (public.get_my_role() = 'SUPER_ADMIN');

CREATE POLICY "kabinets_admin_update" ON kabinets
  FOR UPDATE USING (public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN'))
  WITH CHECK (
    public.get_my_role() = 'SUPER_ADMIN'
    OR (public.get_my_role() = 'EDITOR_KONTEN' AND status <> 'Arsip')
  );

CREATE POLICY "kabinets_admin_delete" ON kabinets
  FOR DELETE USING (public.get_my_role() = 'SUPER_ADMIN');

-- 2. THEMES, MENU, SITE SETTINGS
CREATE POLICY "themes_read" ON cabinet_themes
  FOR SELECT USING (
    public.is_kabinet_publicly_readable(kabinet_id)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "themes_write" ON cabinet_themes
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "menu_read" ON menu_items
  FOR SELECT USING (
    public.is_kabinet_publicly_readable(kabinet_id)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "menu_write" ON menu_items
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "site_settings_read" ON site_settings
  FOR SELECT USING (
    public.is_kabinet_publicly_readable(kabinet_id)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "site_settings_write" ON site_settings
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

-- 3. PUBLISHED CONTENT TABLES (Dinas, Staff, Programs, Gallery, Ormawa)
CREATE POLICY "dinas_read" ON dinas_biro
  FOR SELECT USING (
    (public.is_kabinet_publicly_readable(kabinet_id) AND is_published = true)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN', 'INTERNAL', 'ASPIRASI_VIEWER')
  );

CREATE POLICY "dinas_write" ON dinas_biro
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "staff_read" ON staff
  FOR SELECT USING (
    (public.is_kabinet_publicly_readable(kabinet_id) AND is_published = true)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "staff_write" ON staff
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "programs_read" ON programs
  FOR SELECT USING (
    (public.is_kabinet_publicly_readable(kabinet_id) AND is_published = true)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "programs_write" ON programs
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "gallery_albums_read" ON gallery_albums
  FOR SELECT USING (
    (public.is_kabinet_publicly_readable(kabinet_id) AND is_published = true)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "gallery_albums_write" ON gallery_albums
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "gallery_photos_read" ON gallery_photos
  FOR SELECT USING (
    public.is_kabinet_publicly_readable(kabinet_id)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "gallery_photos_write" ON gallery_photos
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

CREATE POLICY "ormawa_read" ON ormawa
  FOR SELECT USING (
    (public.is_kabinet_publicly_readable(kabinet_id) AND is_published = true)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

CREATE POLICY "ormawa_write" ON ormawa
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

-- 4. EVENTS (KALENDER FTI)
CREATE POLICY "events_read" ON events
  FOR SELECT USING (
    (visibility = 'Publik' AND status = 'Published' AND public.is_kabinet_publicly_readable(kabinet_id))
    OR public.get_my_role() IN ('SUPER_ADMIN', 'INTERNAL')
  );

CREATE POLICY "events_insert" ON events
  FOR INSERT WITH CHECK (
    public.is_kabinet_writable(kabinet_id) AND (
      public.get_my_role() = 'SUPER_ADMIN'
      OR (public.get_my_role() = 'INTERNAL' AND dinas_id = public.get_my_dinas_id())
    )
  );

CREATE POLICY "events_update" ON events
  FOR UPDATE USING (
    public.is_kabinet_writable(kabinet_id) AND (
      public.get_my_role() = 'SUPER_ADMIN'
      OR (public.get_my_role() = 'INTERNAL' AND dinas_id = public.get_my_dinas_id())
    )
  ) WITH CHECK (
    public.is_kabinet_writable(kabinet_id) AND (
      public.get_my_role() = 'SUPER_ADMIN'
      OR (public.get_my_role() = 'INTERNAL' AND dinas_id = public.get_my_dinas_id())
    )
  );

CREATE POLICY "events_delete" ON events
  FOR DELETE USING (
    public.is_kabinet_writable(kabinet_id) AND (
      public.get_my_role() = 'SUPER_ADMIN'
      OR (public.get_my_role() = 'INTERNAL' AND dinas_id = public.get_my_dinas_id())
    )
  );

-- 5. ASPIRATIONS (NO anon SELECT/INSERT, hanya melalui API route service_role)
CREATE POLICY "aspirations_viewer_read" ON aspirations
  FOR SELECT USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'ASPIRASI_VIEWER')
  );

CREATE POLICY "aspirations_viewer_update" ON aspirations
  FOR UPDATE USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'ASPIRASI_VIEWER')
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'ASPIRASI_VIEWER')
  );

-- 6. PROFILES
CREATE POLICY "profiles_self_or_superadmin_read" ON profiles
  FOR SELECT USING (
    id = auth.uid() OR public.get_my_role() = 'SUPER_ADMIN'
  );

CREATE POLICY "profiles_self_password_flag" ON profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND is_active = (SELECT p.is_active FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "profiles_superadmin_write" ON profiles
  FOR ALL USING (public.get_my_role() = 'SUPER_ADMIN')
  WITH CHECK (public.get_my_role() = 'SUPER_ADMIN');

-- 7. AUDIT LOGS
CREATE POLICY "audit_logs_superadmin_read" ON audit_logs
  FOR SELECT USING (public.get_my_role() = 'SUPER_ADMIN');

-- 8. STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public)
VALUES ('public-media', 'public-media', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('aspirasi-attachments', 'aspirasi-attachments', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_media_read" ON storage.objects;
CREATE POLICY "public_media_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-media');

DROP POLICY IF EXISTS "public_media_admin_write" ON storage.objects;
CREATE POLICY "public_media_admin_write" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'public-media'
    AND public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

DROP POLICY IF EXISTS "public_media_admin_delete" ON storage.objects;
CREATE POLICY "public_media_admin_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'public-media'
    AND public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

-- ============================================================================
-- Seed Kabinet Vismayakriya sebagai kabinet Aktif default
-- Idempotent (aman dijalankan ulang)
-- ============================================================================

INSERT INTO public.kabinets (
  id, nama, slug, periode, tagline, deskripsi, visi, misi,
  filosofi_nama, filosofi_detail, logo_url, hero_image_url, status, stats
) VALUES (
  '11111111-1111-4111-8111-111111111111',
  'Kabinet Vismayakriya',
  'vismayakriya',
  '2025/2026',
  'Rumah Pergerakan yang Adaptif, Kolaboratif, dan Bereksistensi',
  'Badan Eksekutif Mahasiswa Keluarga Mahasiswa Fakultas Teknologi Informasi Universitas Andalas (BEM KM FTI UNAND) adalah lembaga eksekutif tertinggi di tingkat fakultas yang menjadi episentrum kolaborasi, pergerakan, dan pelayanan mahasiswa FTI.',
  'Mewujudkan BEM KM FTI sebagai rumah pergerakan yang adaptif, kolaboratif, dan bereksistensi.',
  '[
    {"title":"Pengawalan Aspirasi Mahasiswa","desc":"Berperan aktif dalam mengawal isu, memperjuangkan aspirasi, serta menghadirkan gerakan yang kritis dan solutif bagi mahasiswa."},
    {"title":"Sinergi dan Kolaborasi","desc":"Berkolaborasi dengan himpunan, UKM, dan elemen internal maupun eksternal dalam membangun gerakan yang solid, progresif, dan berdampak."},
    {"title":"Karya dan Prestasi","desc":"Bereksistensi melalui karya, prestasi, dan program strategis yang mengharumkan nama FTI serta memperluas pengaruhnya di tingkat kampus maupun masyarakat luas."}
  ]'::jsonb,
  'Kabinet Vismaya Kriya berasal dari bahasa Sanskerta, yaitu Vismaya yang berarti menakjubkan dan Kriya yang berarti tindakan.',
  '[
    {"element":"Bentuk Api","meaning":"Api melambangkan semangat, energi, dan tekad Kabinet Vismayakriya yang terus menyala."},
    {"element":"4 Lapisan Api","meaning":"Empat lapis api melambangkan Visi, Inovasi, Kolaborasi, dan Eksekusi."},
    {"element":"5 Bintang (Spark)","meaning":"Lima bintang melambangkan tiga jurusan dan dua UKMF sebagai elemen utama FTI."},
    {"element":"Warna Biru","meaning":"Melambangkan kepercayaan, profesionalisme, intelektualitas, kepemimpinan, serta inovasi teknologi."}
  ]'::jsonb,
  '/vismayakriya/kabinet/vismayakriya.webp',
  '/vismayakriya/dinasvismayakriya/kegiatan/foto-bersama.webp',
  'Aktif',
  '[
    {"number":8,"label":"DINAS","suffix":""},
    {"number":2,"label":"BIRO","suffix":""},
    {"number":65,"label":"PROGRAM KERJA","suffix":"+"},
    {"number":77,"label":"PENGURUS & STAF","suffix":"+"}
  ]'::jsonb
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.cabinet_themes (kabinet_id)
VALUES ('11111111-1111-4111-8111-111111111111')
ON CONFLICT (kabinet_id) DO NOTHING;

INSERT INTO public.site_settings (
  kabinet_id, nama_organisasi, subjudul_organisasi, logo_url, favicon_url,
  email, telepon, alamat, instagram_url, linkedin_url, youtube_url, tiktok_url, teks_footer
) VALUES (
  '11111111-1111-4111-8111-111111111111',
  'BEM KM FTI UNAND',
  'Fakultas Teknologi Informasi • Universitas Andalas',
  '/vismayakriya/BEM.webp',
  '/vismayakriya/BEM.webp',
  'bemkmftiunand@gmail.com',
  '+62 812-0000-0000',
  'Gedung Fakultas Teknologi Informasi, Kampus Universitas Andalas, Limau Manis, Padang, Sumatera Barat 25163',
  'https://www.instagram.com/bemkmftiunand?jplx=OHEyZ2NyeWxvbTRk',
  'https://www.linkedin.com/company/bem-km-fti-unand',
  'https://www.youtube.com/@bemkmftiunand',
  'https://www.tiktok.com/@bemkmftiunand',
  '© 2026 BEM KM FTI Universitas Andalas — Kabinet Vismayakriya. Seluruh hak cipta dilindungi.'
) ON CONFLICT (kabinet_id) DO NOTHING;

-- Dinas & Biro (10 unit)
INSERT INTO public.dinas_biro (id, kabinet_id, slug, nama, nama_singkat, jenis, subjudul, deskripsi, visi, misi, ikon_url, banner_url, ketua_nama, wakil_nama, urutan, is_published)
VALUES
  ('22222222-2222-4222-8222-222222222201','11111111-1111-4111-8111-111111111111','audkes','Audit & Kesekretariatan','Audkes','Biro','Mengelola tata kelola administrasi surat-menyurat, pengarsipan digital kabinet, dan audit internal demi transparansi.','Biro Audit Internal dan Kestari berperan dalam menjaga ketertiban, administrasi, dan keberlangsungan internal BEM KM FTI UNAND.','Menjadi biro yang profesional, transparan, dan akuntabel dalam pengelolaan administrasi serta pengawasan internal.','["Membangun lingkungan organisasi yang solid dan harmonis.","Menjalankan monitoring dan evaluasi secara konsisten."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Audkes.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release AUDKES.webp','Equilibrilio Adilia','Monica Cania',1,true),
  ('22222222-2222-4222-8222-222222222202','11111111-1111-4111-8111-111111111111','kso','Kesenian & Olahraga','KSO','Biro','Mendukung pengembangan minat dan bakat mahasiswa melalui kolaborasi di bidang seni dan olahraga.','Biro dalam BEM KM FTI UNAND yang berperan mendukung pengembangan minat dan bakat seni serta olahraga.','Mewujudkan lingkungan yang aktif, kreatif, sehat, dan kolaboratif.','["Menyediakan wadah pengembangan minat dan bakat.","Menanamkan nilai sportivitas dan kerjasama."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/kso.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/FotoPress Release KSO.webp','Muhammad Farrel Giovanni','Adila Bintang',2,true),
  ('22222222-2222-4222-8222-222222222203','11111111-1111-4111-8111-111111111111','adkesma','Advokasi & Kesejahteraan Mahasiswa','Adkesma','Dinas','Garda terdepan dalam mengawal aspirasi, beasiswa, isu UKT, fasilitas kampus, dan kesehatan mental mahasiswa.','Dinas Adkesma berfokus menampung serta membantu KM FTI yang terkendala perkuliahan dan mengaudisikannya ke pimpinan fakultas.','Mewujudkan profesionalitas dalam melayani secara advokatif dan edukatif demi kesejahteraan mahasiswa FTI.','["Aktif menangani permasalahan mahasiswa FTI.","Menampung dan memperjuangkan aspirasi mahasiswa."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Adkesma.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release ADKESMA.webp','Ahmad Faiz Batubara','Khalisah Iori Syakirah',3,true),
  ('22222222-2222-4222-8222-222222222204','11111111-1111-4111-8111-111111111111','eksternal','Hubungan Eksternal','Eksternal','Dinas','Membangun jejaring kolaborasi lintas kampus, alumni, industri teknologi, dan masyarakat luas.','Dinas Eksternal memperkuat eksistensi FTI sekaligus menjalin relasi dengan pihak di luar fakultas.','Menjadikan Dinas Eksternal sebagai pintu kolaborasi FTI yang aktif mencari peluang dan menjaga relasi.','["Menjaga komunikasi dengan pihak eksternal.","Membuka kolaborasi yang relevan bagi KM FTI."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Eksternal.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Realese EKTERNAL.webp','Muhammad Farid Al Hafizh','Aisyah Widia Wati. H',4,true),
  ('22222222-2222-4222-8222-222222222205','11111111-1111-4111-8111-111111111111','internal','Hubungan Internal','Internal','Dinas','Perekat keharmonisan, konsolidasi, dan sinergi bersama Himpunan dan UKM di lingkungan FTI.','Dinas Internal menjaga keharmonisan dan solidaritas KM FTI melalui koordinasi dan pengawalan Kalender FTI.','Mewujudkan Dinas Internal yang mampu menyatukan langkah di internal KM FTI.','["Membangun komunikasi internal yang efektif.","Memperkuat solidaritas KM FTI."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Internal.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release INTERNAL.webp','Ferdian Rahman','Adinda Queen Salsabilla',5,true),
  ('22222222-2222-4222-8222-222222222206','11111111-1111-4111-8111-111111111111','kastrat','Kajian & Aksi Strategis','Kastrat','Dinas','Pusat analisis intelektual, telaah kebijakan publik, advokasi kesetaraan, dan pergerakan kritis mahasiswa.','Dinas Kastrat berperan sebagai pusat kajian dan penggerak advokasi berbasis riset dan data.','Menjadi lokomotif pergerakan mahasiswa yang kritis, berbasis riset, progresif, dan humanis.','["Menghasilkan kajian berbasis data.","Mengawal aspirasi mahasiswa secara strategis."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Kastrat.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release KASTRAT.webp','Bayu Mutawakkil','Rajel Novita',6,true),
  ('22222222-2222-4222-8222-222222222207','11111111-1111-4111-8111-111111111111','medinkraf','Media, Informasi, & Kreatif','Medinkraf','Dinas','Etalase visual, arsitek konten kreatif, videografi, dan manajemen saluran informasi digital kabinet.','Dinas Medinkraf mengelola komunikasi visual, publikasi digital, dan dokumentasi kegiatan BEM KM FTI UNAND.','Menjadi dinas yang proaktif dan inovatif dalam pengelolaan konten multimedia.','["Menyediakan informasi yang akurat dan terkini.","Menghadirkan konten kreatif dan inspiratif."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Medinkraf.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release MEDINKRAF.webp','Muhammad Ikhsan Pratama','Fazira Naysa',7,true),
  ('22222222-2222-4222-8222-222222222208','11111111-1111-4111-8111-111111111111','psdm','Pengembangan Sumber Daya Mahasiswa','PSDM','Dinas','Kawah candradimuka penempaan karakter, kepemimpinan, dan kaderisasi penerus estafet pergerakan.','Dinas PSDM mengembangkan potensi mahasiswa melalui program pembinaan hardskill, softskill, dan kepemimpinan.','Mewujudkan BEM KM FTI UNAND sebagai pusat pembentukan pribadi yang berprestasi dan inspiratif.','["Memfasilitasi pengembangan potensi mahasiswa.","Mengembangkan kepemimpinan yang kolaboratif."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Psdm.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release PSDM.webp','Zaki Alfurqani','Adinda Najwa Otvatiani',8,true),
  ('22222222-2222-4222-8222-222222222209','11111111-1111-4111-8111-111111111111','ristek','Riset & Teknologi','Ristek','Dinas','Katalisator riset inovatif, kompetisi IT, dan pengembangan solusi teknologi civitas akademika.','Dinas Ristek mendorong budaya riset dan inovasi teknologi di FTI UNAND.','Menjadikan Dinas Ristek sebagai pusat pengembangan riset dan teknologi yang berkelanjutan.','["Mengembangkan budaya riset dan berpikir ilmiah.","Mendorong pemanfaatan teknologi untuk akademik."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Ristek.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release RISTEK.webp','Arib Jilham','Ayesah Lutfiah Maharani',9,true),
  ('22222222-2222-4222-8222-222222222210','11111111-1111-4111-8111-111111111111','sosmasling','Sosial Masyarakat & Lingkungan Hidup','Sosmasling','Dinas','Saluran dedikasi sosial, desa binaan, aksi tanggap kebencanaan, dan pelestarian lingkungan hidup.','Dinas Sosmasling berfokus pada pengabdian masyarakat serta kepedulian terhadap isu sosial dan lingkungan.','Mewujudkan wadah yang aktif dan responsif dalam meningkatkan kontribusi mahasiswa FTI.','["Menyelenggarakan program kepedulian sosial dan lingkungan.","Menumbuhkan kepekaan sosial mahasiswa FTI."]'::jsonb,'/vismayakriya/dinasvismayakriya/logo/Sosmasling.png','/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release SOSMASLING.webp','Faiz Anargya','Zhafira Fatihah Oswiputri',10,true)
ON CONFLICT (kabinet_id, slug) DO NOTHING;

-- Kabinet Inti Staff
INSERT INTO public.staff (id, kabinet_id, dinas_id, nama, jabatan, jurusan, angkatan, foto_url, is_kabinet_inti, urutan, is_published)
VALUES
  ('33333333-3333-4333-8333-333333333301','11111111-1111-4111-8111-111111111111',NULL,'Mujahid Adlis Salam','Gubernur BEM KM FTI','Teknik Komputer','2023','/vismayakriya/dinasvismayakriya/press release/inti_Mujahid Adlis Salam.webp',true,1,true),
  ('33333333-3333-4333-8333-333333333302','11111111-1111-4111-8111-111111111111',NULL,'Muhammad Farid Junaidi','Wakil Gubernur BEM KM FTI','Sistem Informasi','2023','/vismayakriya/dinasvismayakriya/press release/inti_Muhammad Farid Junaidi.webp',true,2,true),
  ('33333333-3333-4333-8333-333333333303','11111111-1111-4111-8111-111111111111',NULL,'Alya Ananta Taufik','Sekretaris Daerah','Sistem Informasi','2023','/vismayakriya/dinasvismayakriya/press release/inti_Alya Ananta Taufik.webp',true,3,true),
  ('33333333-3333-4333-8333-333333333304','11111111-1111-4111-8111-111111111111',NULL,'Ashyra Prasiwi','Bendahara Daerah','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/press release/inti_Ashyra Prasiwi.webp',true,4,true)
ON CONFLICT (id) DO NOTHING;

-- Sample Program Kerja
INSERT INTO public.programs (id, kabinet_id, dinas_id, nama, slug, deskripsi, tanggal, lokasi, status, is_featured, is_published)
VALUES
  ('44444444-4444-4444-8444-444444444401','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Maternal (Manajemen Kinerja Internal)','maternal','Menjaga kebersihan dan kerapian sekretariat serta penyusunan SOP dan PAP guna menciptakan lingkungan kerja yang teratur.','Selama Kepengurusan','Sekretariat BEM KM FTI UNAND','Berjalan',true,true),
  ('44444444-4444-4444-8444-444444444402','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Advotalk & Pengawalan Aspirasi','advotalk','Forum dialog terbuka mahasiswa bersama pimpinan fakultas untuk membahas isu akademik, UKT, dan fasilitas kampus.','September 2026','Aula FTI UNAND','Berjalan',true,true),
  ('44444444-4444-4444-8444-444444444403','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','BAKTI FTI & Kalibrasi Ormawa','bakti-fti','Penyambutan mahasiswa baru FTI serta penguatan kolaborasi antara BEM, Himpunan, dan UKMF di lingkungan FTI.','Agustus 2026','Kampus Limau Manis UNAND','Terlaksana',true,true),
  ('44444444-4444-4444-8444-444444444404','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','FTI Hackathon & Techcorner','fti-hackathon','Kompetisi pengembangan solusi teknologi inovatif dan publikasi riset mahasiswa FTI.','Oktober 2026','FTI UNAND','Akan Datang',true,true)
ON CONFLICT (kabinet_id, slug) DO NOTHING;

-- Sample Public Events (Kalender FTI)
INSERT INTO public.events (id, kabinet_id, judul, deskripsi, mulai, selesai, lokasi, kategori, dinas_id, visibility, status)
VALUES
  ('55555555-5555-4555-8555-555555555501','11111111-1111-4111-8111-111111111111','Advotalk Mahasiswa FTI','Forum dialog terbuka antara mahasiswa FTI dengan pimpinan fakultas terkait akademik dan fasilitas.','2026-12-12 09:00:00+07','2026-12-12 12:00:00+07','Aula Dekanat FTI UNAND','Kegiatan BEM','22222222-2222-4222-8222-222222222203','Publik','Published'),
  ('55555555-5555-4555-8555-555555555502','11111111-1111-4111-8111-111111111111','Rapat Evaluasi Internal Kabinet','Rapat internal evaluasi kinerja tengah periode (tidak tampil di kalender publik).','2026-12-14 14:00:00+07','2026-12-14 16:00:00+07','Sekretariat BEM KM FTI','Kegiatan BEM','22222222-2222-4222-8222-222222222205','Internal','Published')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- BEM KM FTI UNAND - Multi-Cabinet CMS
-- Migration 004: Organisasi (Himpunan/UKM), Filosofi, Dinas Photos, & Extra Columns
-- Idempotent: aman dijalankan pada database yang sudah berjalan
-- ============================================================================

-- 1. Tabel Baru: organisasi (Himpunan & UKM)
CREATE TABLE IF NOT EXISTS organisasi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  tipe TEXT NOT NULL DEFAULT 'Himpunan',
  nama TEXT NOT NULL,
  nama_lengkap TEXT NOT NULL DEFAULT '',
  departemen TEXT DEFAULT '',
  deskripsi TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  visi TEXT DEFAULT '',
  misi JSONB NOT NULL DEFAULT '[]'::jsonb,
  instagram_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kabinet_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_organisasi_kabinet ON organisasi(kabinet_id, sort_order);

-- 2. Tabel Baru: tentang_filosofi
CREATE TABLE IF NOT EXISTS tentang_filosofi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  isi TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tentang_filosofi_kabinet ON tentang_filosofi(kabinet_id, sort_order);

-- 3. Tabel Baru: dinas_photos (multi-foto kegiatan / press release per dinas)
CREATE TABLE IF NOT EXISTS dinas_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kabinet_id UUID NOT NULL REFERENCES kabinets(id) ON DELETE CASCADE,
  dinas_id UUID NOT NULL REFERENCES dinas_biro(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT DEFAULT '',
  periode_label TEXT DEFAULT 'Periode 2026',
  urutan INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dinas_photos_dinas ON dinas_photos(kabinet_id, dinas_id, urutan);

-- 4. Tambah kolom ekstra secara idempotent pada tabel yang ada
ALTER TABLE dinas_biro
  ADD COLUMN IF NOT EXISTS cover_caption TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS cover_periode TEXT DEFAULT 'Periode 2026';

ALTER TABLE staff
  ADD COLUMN IF NOT EXISTS core_group TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS prodi TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS role_level TEXT DEFAULT 'fungsionaris';

ALTER TABLE programs
  ADD COLUMN IF NOT EXISTS kategori TEXT DEFAULT 'Umum',
  ADD COLUMN IF NOT EXISTS tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS activity_format TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS target_audience TEXT DEFAULT '';

ALTER TABLE gallery_albums
  ADD COLUMN IF NOT EXISTS kategori TEXT DEFAULT 'Kegiatan';

-- 5. RLS untuk tabel baru
ALTER TABLE organisasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE tentang_filosofi ENABLE ROW LEVEL SECURITY;
ALTER TABLE dinas_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organisasi_read" ON organisasi;
CREATE POLICY "organisasi_read" ON organisasi
  FOR SELECT USING (
    (public.is_kabinet_publicly_readable(kabinet_id) AND is_published = true)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

DROP POLICY IF EXISTS "organisasi_write" ON organisasi;
CREATE POLICY "organisasi_write" ON organisasi
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

DROP POLICY IF EXISTS "tentang_filosofi_read" ON tentang_filosofi;
CREATE POLICY "tentang_filosofi_read" ON tentang_filosofi
  FOR SELECT USING (
    public.is_kabinet_publicly_readable(kabinet_id)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

DROP POLICY IF EXISTS "tentang_filosofi_write" ON tentang_filosofi;
CREATE POLICY "tentang_filosofi_write" ON tentang_filosofi
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

DROP POLICY IF EXISTS "dinas_photos_read" ON dinas_photos;
CREATE POLICY "dinas_photos_read" ON dinas_photos
  FOR SELECT USING (
    public.is_kabinet_publicly_readable(kabinet_id)
    OR public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
  );

DROP POLICY IF EXISTS "dinas_photos_write" ON dinas_photos;
CREATE POLICY "dinas_photos_write" ON dinas_photos
  FOR ALL USING (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  ) WITH CHECK (
    public.get_my_role() IN ('SUPER_ADMIN', 'EDITOR_KONTEN')
    AND public.is_kabinet_writable(kabinet_id)
  );

-- ============================================================================
-- SEED DATA TAMBAHAN UNTUK KABINET VISMAYAKRIYA
-- ============================================================================

-- A. Organisasi (Himpunan & UKM - 6 Lembaga)
INSERT INTO public.organisasi (
  id, kabinet_id, slug, tipe, nama, nama_lengkap, departemen, deskripsi, logo_url, visi, misi, instagram_url, linkedin_url, sort_order, is_published
) VALUES
  (
    '66666666-6666-4666-8666-666666666601',
    '11111111-1111-4111-8111-111111111111',
    'hmif',
    'Himpunan',
    'HMIF UNAND',
    'Himpunan Mahasiswa Informatika',
    'Departemen Informatika (S1 Teknik Informatika)',
    'Lembaga eksekutif mahasiswa tingkat jurusan yang menaungi seluruh mahasiswa Departemen Informatika FTI UNAND. Berfokus pada pengembangan nalar komputasi, keahlian rekayasa perangkat lunak, riset kecerdasan buatan, dan solidaritas keluarga besar HMIF.',
    '/vismayakriya/himpunan/hmif.webp',
    'Mewujudkan HMIF sebagai himpunan mahasiswa yang solutif, unggul di bidang teknologi informasi, berorientasi riset, dan menjunjung tinggi nilai kekeluargaan.',
    '["Mengakselerasi pembinaan keahlian koding dan persiapan karir software engineering bagi mahasiswa Informatika.","Menyelenggarakan ruang kebersamaan dan konsolidasi aktif antar-angkatan mahasiswa Informatika.","Menjadi jembatan komunikasi yang responsif antara mahasiswa dengan dekanat & departemen."]'::jsonb,
    'https://instagram.com/hmifunand',
    '',
    1,
    true
  ),
  (
    '66666666-6666-4666-8666-666666666602',
    '11111111-1111-4111-8111-111111111111',
    'hmsi',
    'Himpunan',
    'HMSI UNAND',
    'Himpunan Mahasiswa Sistem Informasi',
    'Departemen Sistem Informasi (S1 Sistem Informasi)',
    'Organisasi kemahasiswaan jurusan yang mewadahi mahasiswa Sistem Informasi. Menjadi katalisator pengembangan kompetensi arsitektur bisnis digital, manajemen proyek IT, analisis data, serta tata kelola teknologi informasi.',
    '/vismayakriya/himpunan/hmsi.webp',
    'Mewujudkan HMSI yang inovatif, profesional, berintegritas tinggi, dan berdaya saing global dalam integrasi bisnis dan teknologi.',
    '["Meningkatkan kapasitas mahasiswa dalam analisis bisnis, UI/UX design, dan manajemen produk IT.","Membangun sinergi kolaboratif bersama alumni Sistem Informasi di dunia industri.","Menyediakan wadah penampung aspirasi serta pendampingan akademik mahasiswa Sistem Informasi."]'::jsonb,
    'https://instagram.com/hmsiunand',
    '',
    2,
    true
  ),
  (
    '66666666-6666-4666-8666-666666666603',
    '11111111-1111-4111-8111-111111111111',
    'himatekom',
    'Himpunan',
    'HIMATEKOM UNAND',
    'Himpunan Mahasiswa Teknik Komputer',
    'Departemen Teknik Komputer (S1 Teknik Komputer)',
    'Himpunan mahasiswa yang menaungi civitas akademika Teknik Komputer. Berfokus pada penguasaan sistem terbenam (embedded systems), Internet of Things (IoT), jaringan komputer, keamanan siber, dan robotika.',
    '/vismayakriya/himpunan/himatekom.webp',
    'Menjadikan HIMATEKOM sebagai wadah pembentukan teknokrat muda yang solutif di bidang perangkat keras dan sistem jaringan komputer.',
    '["Menyelenggarakan workshop dan riset terapan di bidang IoT, Robotika, dan Cybersecurity.","Mempererat rasa persaudaraan dan jiwa kebersamaan mahasiswa Teknik Komputer.","Mendorong partisipasi mahasiswa dalam ajang kompetisi teknologi nasional dan internasional."]'::jsonb,
    'https://instagram.com/himatekomunand',
    '',
    3,
    true
  ),
  (
    '66666666-6666-4666-8666-666666666604',
    '11111111-1111-4111-8111-111111111111',
    'dpm',
    'UKM',
    'DPM FTI UNAND',
    'Dewan Perwakilan Mahasiswa FTI',
    'Lembaga Legislatif & Pengawasan Mahasiswa FTI',
    'Lembaga tinggi kemahasiswaan di tingkat fakultas yang menjalankan fungsi perancangan undang-undang (legislasi), pengawasan kinerja BEM KM FTI, serta penganggaran dan penyaluran aspirasi resmi mahasiswa FTI.',
    '/vismayakriya/ukm/dpm.webp',
    'Mewujudkan DPM FTI yang independen, responsif, akuntabel, dan berwibawa dalam mengawal keadilan dan aspirasi KM FTI.',
    '["Merumuskan dan memperbarui regulasi kelembagaan kemahasiswaan FTI yang relevan.","Mengawasi pelaksanaan anggaran dan program kerja BEM KM FTI secara obyektif.","Menjadi kanal penyaluran aspirasi hukum dan kelembagaan bagi mahasiswa."]'::jsonb,
    'https://instagram.com/dpmftiunand',
    '',
    4,
    true
  ),
  (
    '66666666-6666-4666-8666-666666666605',
    '11111111-1111-4111-8111-111111111111',
    'fsi',
    'UKM',
    'FSI FTI UNAND',
    'Forum Studi Islam FTI',
    'Unit Kegiatan Kerohanian Islam FTI',
    'Lembaga dakwah kampus di tingkat fakultas yang bergerak dalam pembinaan karakter spiritual, pembentukan moral keislaman, kajian keilmuan Islam, serta kegiatan sosial kemanusiaan bagi mahasiswa FTI.',
    '/vismayakriya/ukm/fsi.webp',
    'Menjadi pusat pembinaan karakter Islami yang menyeimbangkan kecerdasan intelektual teknologi dan spiritualitas.',
    '["Menyelenggarakan kajian keislaman rutin yang relevan dengan tantangan etika teknologi modern.","Membina nilai-nilai persaudaraan ukhuwah islamiyah di lingkungan fakultas.","Melaksanakan aksi bakti sosial dan kemanusiaan berbasis nilai kepedulian Islam."]'::jsonb,
    'https://instagram.com/fsiftiunand',
    '',
    5,
    true
  ),
  (
    '66666666-6666-4666-8666-666666666606',
    '11111111-1111-4111-8111-111111111111',
    'tectona',
    'UKM',
    'TECTONA FTI',
    'Tectona FTI UNAND',
    'Unit Kegiatan Pecinta Alam & Kebencanaan',
    'Organisasi pecinta alam mahasiswa FTI yang berfokus pada kegiatan petualangan alam bebas, pendidikan konservasi lingkungan, serta pelatihan respon cepat penanggulangan bencana alam.',
    '/vismayakriya/ukm/tectona.webp',
    'Membentuk pribadi mahasiswa pecinta alam yang tangguh, peduli kelestarian lingkungan, dan siap dalam kemanusiaan.',
    '["Mengadakan pendidikan dan latihan dasar kepecintaalaman bagi fungsionaris.","Mengkampanyekan konservasi lingkungan dan pengurangan jejak karbon kampus.","Terjun langsung dalam aksi tanggap darurat dan pencarian pertolongan (SAR) saat terjadi bencana."]'::jsonb,
    'https://instagram.com/tectonaftiunand',
    '',
    6,
    true
  )
ON CONFLICT (kabinet_id, slug) DO NOTHING;

-- B. Tentang Filosofi (4 Elemen Filosofi Vismayakriya)
INSERT INTO public.tentang_filosofi (id, kabinet_id, judul, isi, sort_order)
VALUES
  ('77777777-7777-4777-8777-777777777701', '11111111-1111-4111-8111-111111111111', 'Bentuk Api', 'Api melambangkan semangat, energi, dan tekad Kabinet Vismayakriya yang terus menyala. Api juga menjadi simbol transformasi dan perubahan positif, dengan harapan mampu menyalakan ide, menggerakkan mahasiswa, dan menghasilkan karya yang berdampak.', 1),
  ('77777777-7777-4777-8777-777777777702', '11111111-1111-4111-8111-111111111111', '4 Lapisan Api', 'Empat lapis api melambangkan Visi, Inovasi, Kolaborasi, dan Eksekusi sebagai tahapan gerakan Kabinet Vismayakriya dalam mewujudkan perubahan yang progresif, solid, dan berdampak.', 2),
  ('77777777-7777-4777-8777-777777777703', '11111111-1111-4111-8111-111111111111', '5 Bintang (Spark)', 'Lima bintang melambangkan tiga jurusan dan dua UKMF sebagai elemen utama FTI. Kelimanya mencerminkan semangat Kabinet Vismayakriya untuk merangkul seluruh elemen FTI dalam gerakan yang solid, kolaboratif, dan berdampak.', 3),
  ('77777777-7777-4777-8777-777777777704', '11111111-1111-4111-8111-111111111111', 'Warna', 'Warna biru melambangkan kepercayaan, profesionalisme, intelektualitas, dan kepemimpinan. Sebagai identitas FTI, biru juga merepresentasikan teknologi, inovasi, serta proses pertumbuhan menuju karya dan dampak nyata.', 4)
ON CONFLICT (id) DO NOTHING;

-- C. Perbarui path foto & core_group Kabinet Inti di staff
UPDATE public.staff SET core_group = 'gubernur', role_level = 'pimpinan', prodi = 'Teknik Komputer', jurusan = 'Teknik Komputer', angkatan = '2023', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Mujahid Adlis Salam.webp', instagram_url = 'https://instagram.com/rayhanfitrah', linkedin_url = 'https://linkedin.com/in/rayhanfitrah' WHERE id = '33333333-3333-4333-8333-333333333301';
UPDATE public.staff SET core_group = 'wakil', role_level = 'pimpinan', prodi = 'Sistem Informasi', jurusan = 'Sistem Informasi', angkatan = '2023', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Muhammad Farid Junaidi.webp', instagram_url = 'https://instagram.com/ahmadrizky', linkedin_url = 'https://linkedin.com/in/ahmadrizky' WHERE id = '33333333-3333-4333-8333-333333333302';
UPDATE public.staff SET core_group = 'sekretariat', role_level = 'pimpinan', prodi = 'Sistem Informasi', jurusan = 'Sistem Informasi', angkatan = '2023', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Alya Ananta Taufik.webp', instagram_url = 'https://instagram.com/nabilaputri', linkedin_url = 'https://linkedin.com/in/nabilaputri' WHERE id = '33333333-3333-4333-8333-333333333303';
UPDATE public.staff SET core_group = 'keuangan', role_level = 'pimpinan', prodi = 'Sistem Informasi', jurusan = 'Sistem Informasi', angkatan = '2024', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Ashyra Prasiwi.webp', instagram_url = 'https://instagram.com/zahraanindya', linkedin_url = 'https://linkedin.com/in/zahraanindya' WHERE id = '33333333-3333-4333-8333-333333333304';

-- Perbarui cover caption & periode pada dinas_biro
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Audkes', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222201';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf KSO', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222202';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Adkesma', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222203';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Eksternal', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222204';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Internal', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222205';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Kastrat', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222206';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Medinkraf', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222207';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf PSDM', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222208';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Ristek', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222209';
UPDATE public.dinas_biro SET cover_caption = 'Foto Press Release Bersama Pengurus & Staf Sosmasling', cover_periode = 'Periode 2026' WHERE id = '22222222-2222-4222-8222-222222222210';

-- D. Dinas Photos (Press Release per Dinas)
INSERT INTO public.dinas_photos (id, kabinet_id, dinas_id, image_url, caption, periode_label, urutan)
VALUES
  ('88888888-8888-4888-8888-888888888801', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release AUDKES.webp', 'Foto Press Release Bersama Pengurus & Staf Audkes', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888802', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/FotoPress Release KSO.webp', 'Foto Press Release Bersama Pengurus & Staf KSO', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888803', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release ADKESMA.webp', 'Foto Press Release Bersama Pengurus & Staf Adkesma', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888804', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Realese EKTERNAL.webp', 'Foto Press Release Bersama Pengurus & Staf Eksternal', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888805', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release INTERNAL.webp', 'Foto Press Release Bersama Pengurus & Staf Internal', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888806', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release KASTRAT.webp', 'Foto Press Release Bersama Pengurus & Staf Kastrat', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888807', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release MEDINKRAF.webp', 'Foto Press Release Bersama Pengurus & Staf Medinkraf', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888808', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release PSDM.webp', 'Foto Press Release Bersama Pengurus & Staf PSDM', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888809', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release RISTEK.webp', 'Foto Press Release Bersama Pengurus & Staf Ristek', 'Periode 2026', 1),
  ('88888888-8888-4888-8888-888888888810', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release SOSMASLING.webp', 'Foto Press Release Bersama Pengurus & Staf Sosmasling', 'Periode 2026', 1)
ON CONFLICT (id) DO NOTHING;

-- E. Seed Lengkap Pimpinan & Fungsionaris/Staf 10 Dinas/Biro (74 Pengurus)
INSERT INTO public.staff (id, kabinet_id, dinas_id, nama, jabatan, jurusan, prodi, angkatan, foto_url, instagram_url, linkedin_url, is_kabinet_inti, role_level, urutan, is_published)
VALUES
  ('33333333-3333-4333-8333-333333330101', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Equilibrilio Adilia', 'Kepala Biro Audkes', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Equilibrilio Adilia.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330102', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Monica Cania', 'Sekretaris Biro Audkes', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Monica Cania.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330103', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Naira Ramadhani Halil', 'Bendahara Biro Audkes', 'Informatika', 'Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Naira Ramadhani Halil.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330104', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Muhammad Rafi Saddiq', 'Staf Biro Audkes', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Muhammad Rafi Saddiq.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330105', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Aliyah Zahratul Salsa Dira', 'Staf Biro Audkes', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Aliyah Zahratul Salsa Dira.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330106', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Habbiel Zidanu Arsa', 'Staf Biro Audkes', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Habbiel Zidanu Arsa.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330107', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Shofiya Naura Jannah', 'Staf Biro Audkes', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Shofiya Naura Jannah.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330108', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Rifdah Adela Putri', 'Staf Biro Audkes', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Rifdah Adela Putri.webp', 'https://instagram.com', '', false, 'fungsionaris', 8, true),
  ('33333333-3333-4333-8333-333333330201', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Muhammad Farrel Giovanni', 'Kepala Biro KSO', 'Informatika', 'Informatika', '2023', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Muhammad Farrel Giovanni.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330202', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Adila Bintang', 'Sekretaris Biro KSO', 'Informatika', 'Informatika', '2024', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Adila Bintang.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330203', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Aisyah Desti Mitalianti', 'Bendahara KSO', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Aisyah Desti Mitalianti.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330204', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Alexandra Beatrice Sjamsuardi', 'Staf KSO', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Alexandra Beatrice S..webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330205', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Endy Pardilian', 'Staf KSO', 'Informatika', 'Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Endy Pardilian.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330206', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Filzi Jelila Inda Robbani', 'Staf KSO', 'Informatika', 'Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Filzi Jelila Inda Robbani.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330207', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Fazwa Nisabila', 'Staf KSO', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Fazwa Nisabila.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330208', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'Haziq Raihandira', 'Staf KSO', 'Teknik Komputer', 'Teknik Komputer', '2025', '/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Haziq Raihandira.webp', 'https://instagram.com', '', false, 'fungsionaris', 8, true),
  ('33333333-3333-4333-8333-333333330301', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Ahmad Faiz Batubara', 'Kepala Dinas Adkesma', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Ahmad Faiz Batubara.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330302', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Khalisah Iori Syakirah', 'Sekretaris Dinas Adkesma', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Khalisah Iori Syakira.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330303', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Syakira Naura Jannah', 'Bendahara Adkesma', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Syakira Naura Jannah.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330304', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Hana Rahmadini', 'Staf Adkesma', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Hana Rahmadini.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330305', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Dwi Sonnia Rahmadani', 'Staf Adkesma', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Dwi Sonnia Rahmadani.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330306', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Zahra Nurmaya', 'Staf Adkesma', 'Teknik Komputer', 'Teknik Komputer', '2025', '/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Zahra Nurmaya.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330307', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Muhamad Fajri Aulia', 'Staf Adkesma', 'Informatika', 'Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_M.Fajri Aulia.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330308', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Abdul Jabbar', 'Staf Adkesma', 'Informatika', 'Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Abdul Jabbar.webp', 'https://instagram.com', '', false, 'fungsionaris', 8, true),
  ('33333333-3333-4333-8333-333333330401', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Muhammad Farid Al Hafizh', 'Kepala Dinas Eksternal', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/eksternal/Eksternal_Muhammad Farid Al Hafizh.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330402', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Aisyah Widia Wati. H', 'Sekretaris Dinas Eksternal', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Aisyah Widia Wati.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330403', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Zaskya Marvira', 'Bendahara Eksternal', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Zaskya Marvira.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330404', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Muhammad Zaky Ilham', 'Staf Eksternal', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Muhammad Zaky Ilham.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330405', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Keysa Ashilah Riyanto', 'Staf Eksternal', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Keysa Ashilah Riyanti.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330406', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Weldia Novianda', 'Staf Eksternal', 'Teknik Informatika', 'Teknik Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Weldia Novianda.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330501', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Ferdian Rahman', 'Kepala Dinas Internal', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Ferdian Rahman.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330502', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Adinda Queen Salsabilla', 'Sekretaris Dinas Internal', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Adinda Queen Salsabilla.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330503', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Siti Kayla Reyhana', 'Staf Internal', 'Teknik Komputer', 'Teknik Komputer', '2025', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Siti Kayla Reyhana.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330504', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Ramadhani Amelia Putri', 'Staf Internal', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Ramadhani Amelia Putri.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330505', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Sasya Zamora', 'Staf Internal', 'Informatika', 'Informatika', '2024', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Sasya Zamora.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330506', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Muhammad Yusuf', 'Staf Internal', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Muhammad Yusuf.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330507', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Muhammad Arief Nasril', 'Staf Internal', 'Teknik Komputer', 'Teknik Komputer', '2025', '/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Muhammad Arief Nasril.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330601', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Bayu Mutawakkil', 'Kepala Dinas Kastrat', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Bayu Mutawakkil.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330602', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Rajel Novita', 'Sekretaris Dinas Kastrat', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Rajel Novita.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330603', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Nadya Ulya Ramdhani', 'Bendahara Kastrat', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Nadya Ulya Ramdhani.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330604', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Muhammad Teguh Al Ihsan', 'Staf Kastrat', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Muhammad Teguh Al Ihsan.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330605', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Adam Maulana', 'Staf Kastrat', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Adam Maulana.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330606', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Muhammad Nafil Makarim', 'Staf Kastrat', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Muhammad Nafil Makarim.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330607', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Luthfi Khairan Fauzan', 'Staf Kastrat', 'Teknik Informatika', 'Teknik Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Luthfi Khairan Fauzan.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330701', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Muhammad Ikhsan Pratama', 'Kepala Dinas Medinkraf', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Muhammad Ikhsan Pratama.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330702', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Fazira Naysa', 'Sekretaris Dinas Medinkraf', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Fazira Naysa.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330703', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Najma Hayett De Vitra', 'Bendahara Medinkraf', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Najma Hayett De Vitra.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330704', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Adhitya Naufal', 'Staf Medinkraf', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Adhitya Naufal.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330705', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Raditya Hafis Abyanka', 'Staf Medinkraf', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Raditya Hafis Abyanka.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330706', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Nazwa Mutiara Sabila', 'Staf Medinkraf', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Nazwa Mutiara Sabila.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330707', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Neza Kurnia Lahimi', 'Staf Medinkraf', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Neza Kurnia Lahimi.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330801', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Zaki Alfurqani', 'Kepala Dinas PSDM', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Zaki Alfurqani.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330802', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Adinda Najwa Otvatiani', 'Sekretaris Dinas PSDM', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Adinda Najwa Otvatiani.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330803', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Farrah Aulia', 'Bendahara PSDM', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Farrah Aulia.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330804', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Lathifa Zahra', 'Staf PSDM', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Lathifa Zahra.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330805', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Nabila Syahrani', 'Staf PSDM', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Nabila Syahrani.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330806', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Rembrand Sardi', 'Staf PSDM', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Rembrand Sardi.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330807', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Anatasya Noveralda', 'Staf PSDM', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Anatasya Noveralda.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333330808', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Ghinada Fathanawafa Algma', 'Staf PSDM', 'Informatika', 'Informatika', '2025', '/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Ghinada Fathanawafa Algma.webp', 'https://instagram.com', '', false, 'fungsionaris', 8, true),
  ('33333333-3333-4333-8333-333333330901', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Arib Jilham', 'Kepala Dinas Ristek', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Arib Jilham.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333330902', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Ayesah Lutfiah Maharani', 'Sekretaris Dinas Ristek', 'Sistem Informasi', 'Sistem Informasi', '2024', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Ayesah Lutfiah Maharani.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333330903', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Dwimirza Intania Arsy', 'Bendahara Ristek', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Dwimirza Intania Arsy.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333330904', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Raffael Syahadat Fahlevi', 'Staf Ristek', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Raffael Syahadat Fahlevi.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333330905', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Bintang Veraldi Nibraceae', 'Staf Ristek', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Bintang Veraldi Nibraceae.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333330906', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Salsabiil Aqiilah', 'Staf Ristek', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Salsabiil Aqiilah.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333330907', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Davina Noerfazhira', 'Staf Ristek', 'Teknik Komputer', 'Teknik Komputer', '2025', '/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Davina Noerfazhira.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333331001', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Faiz Anargya', 'Kepala Dinas Sosmasling', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Faiz Anargya.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 1, true),
  ('33333333-3333-4333-8333-333333331002', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Zhafira Fatihah Oswiputri', 'Sekretaris Dinas Sosmasling', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Zhafira Fatihah Oswiputri.webp', 'https://instagram.com', 'https://linkedin.com', false, 'pimpinan', 2, true),
  ('33333333-3333-4333-8333-333333331003', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Alisha Zhahira Zulfis', 'Bendahara Sosmasling', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Alisha Zhahira Zulfis.webp', 'https://instagram.com', '', false, 'fungsionaris', 3, true),
  ('33333333-3333-4333-8333-333333331004', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Kevin Andhika', 'Staf Sosmasling', 'Teknik Komputer', 'Teknik Komputer', '2024', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Kevin Andhika.webp', 'https://instagram.com', '', false, 'fungsionaris', 4, true),
  ('33333333-3333-4333-8333-333333331005', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Yollin Irwan', 'Staf Sosmasling', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Yollin Irawan.webp', 'https://instagram.com', '', false, 'fungsionaris', 5, true),
  ('33333333-3333-4333-8333-333333331006', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Nadine Latisha Elanda', 'Staf Sosmasling', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Nadine Latisha Elanda.webp', 'https://instagram.com', '', false, 'fungsionaris', 6, true),
  ('33333333-3333-4333-8333-333333331007', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Ultan Pradipa Al Fitra', 'Staf Sosmasling', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Ultan Pradipa Al Fitra.webp', 'https://instagram.com', '', false, 'fungsionaris', 7, true),
  ('33333333-3333-4333-8333-333333331008', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'M. Ghaza Pratama', 'Staf Sosmasling', 'Sistem Informasi', 'Sistem Informasi', '2025', '/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_M. Ghaza Pratama.webp', 'https://instagram.com', '', false, 'fungsionaris', 8, true)
ON CONFLICT (id) DO UPDATE SET
  dinas_id = EXCLUDED.dinas_id,
  nama = EXCLUDED.nama,
  jabatan = EXCLUDED.jabatan,
  jurusan = EXCLUDED.jurusan,
  prodi = EXCLUDED.prodi,
  angkatan = EXCLUDED.angkatan,
  foto_url = EXCLUDED.foto_url,
  instagram_url = EXCLUDED.instagram_url,
  linkedin_url = EXCLUDED.linkedin_url,
  role_level = EXCLUDED.role_level,
  urutan = EXCLUDED.urutan,
  is_published = EXCLUDED.is_published;

-- F. Perbarui cover banner EKTERNAL & KSO di dinas_biro
UPDATE public.dinas_biro SET banner_url = '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Realese EKTERNAL.webp' WHERE id = '22222222-2222-4222-8222-222222222204';
UPDATE public.dinas_biro SET banner_url = '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/FotoPress Release KSO.webp' WHERE id = '22222222-2222-4222-8222-222222222202';

-- ============================================================================
-- G. Sinkronisasi Lengkap Deskripsi, Visi, & Misi 10 Dinas/Biro
-- ============================================================================
UPDATE public.dinas_biro
SET
  deskripsi = 'Biro Audit Internal dan Kestari berperan dalam menjaga ketertiban, administrasi, dan keberlangsungan internal BEM KM FTI UNAND. Kestari mengelola administrasi, arsip, inventaris, serta sekretariat, sementara Audit Internal memantau dan mengevaluasi kinerja pengurus dan program kerja. Keduanya bersinergi menciptakan organisasi yang tertib, transparan, efisien, dan harmonis.',
  visi = 'Menjadi biro yang profesional, transparan, dan akuntabel dalam pengelolaan administrasi serta pengawasan internal, guna mendukung kinerja organisasi BEM KM FTI yang efektif, tertib, dan berintegritas.',
  misi = '["Membangun lingkungan organisasi yang solid dan harmonis.","Menjalankan monitoring dan evaluasi secara konsisten.","Menghadirkan program inovatif yang mendorong partisipasi pengurus.","Menanamkan nilai kebersamaan, kepedulian, dan sinergi.","Membangun komunikasi yang terbuka dan konstruktif.","Memastikan setiap pengurus memahami peran dan tanggung jawabnya."]'::jsonb,
  subjudul = 'Mengelola tata kelola administrasi surat-menyurat, pengarsipan digital kabinet, dan audit internal demi transparansi.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'audkes';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Adkesma merupakan Dinas yang berfokus menampung serta membantu KM FTI yang terkendala perkuliahan. Dinas Adkesma menjadi wadah untuk KM FTI yang mengalami kesulitan yang akan di audisikan ke  pihak pimpinan fakultas.',
  visi = 'Mewujudkan profesionalitas dalam melayani dan menjadikan dinas yang aktif, totalitas serta advokatif dan edukatif dengan dedikasi sepenuh hati dalam mewujudkan keadilan dan kesejahteraan Mahasiswa Fakultas Teknologi Informasi.',
  misi = '["Aktif menangani permasalahan mahasiswa FTI.","Memberikan pelayanan secara profesional dan totalitas.","Menyampaikan informasi dan kebijakan secara informatif.","Menampung dan memperjuangkan aspirasi mahasiswa.","Membangun hubungan baik dengan pimpinan fakultas untuk mendukung advokasi."]'::jsonb,
  subjudul = 'Garda terdepan dalam mengawal aspirasi, beasiswa, isu UKT, fasilitas kampus, dan kesehatan mental mahasiswa.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'adkesma';

UPDATE public.dinas_biro
SET
  deskripsi = ' Biro dalam BEM KM FTI UNAND yang berperan dalam mendukung dan berkolaborasi dengan UKM yang bergerak di bidang seni dan olahraga. KSO berfokus pada pengembangan minat dan bakat mahasiswa melalui berbagai kegiatan kesenian seperti tari serta kegiatan olahraga seperti futsal dan basket. KSO diharapkan mampu menciptakan lingkungan yang aktif, kreatif, sehat, serta mempererat kebersamaan dan sportivitas di lingkungan BEM KM FTI UNAND',
  visi = 'Mewujudkan lingkungan yang aktif, kreatif, sehat, dan kolaboratif melalui pengembangan minat dan bakat di bidang kesenian dan olahraga dalam BEM KM FTI UNAND.',
  misi = '["Menyediakan wadah bagi anggota untuk mengembangkan minat dan bakat di bidang kesenian dan olahraga.","Menyelenggarakan kegiatan yang dapat meningkatkan kebersamaan dan solidaritas antar anggota.","Mengadakan program kerja yang inovatif, kreatif, dan bermanfaat bagi seluruh anggota BEM KM FTI.","Menanamkan nilai sportivitas, disiplin, dan kerjasama dalam setiap kegiatan.","Mendorong partisipasi aktif anggota dalam setiap kegiatan kesenian dan olahraga."]'::jsonb,
  subjudul = ' Mendukung pengembangan minat dan bakat mahasiswa melalui kolaborasi di bidang seni dan olahraga, serta membangun lingkungan yang aktif, kreatif, sehat, dan sportif.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'kso';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Eksternal merupakan salah satu bagian dalam struktur Kabinet Vismayakriya BEM KM FTI UNAND. Dinas ini dibentuk dengan tujuan untuk memperkuat eksistensi FTI sekaligus menjalin dan mengembangkan relasi dengan berbagai pihak di luar, seperti fakultas lain di UNAND, BEM KM UNAND, hingga pihak eksternal kampus. Dalam pelaksanaannya, Dinas Eksternal terdiri dari 8 orang anggota yang dipimpin oleh seorang kepala dinas.',
  visi = 'Menjadikan Dinas Eksternal sebagai pintu kolaborasi FTI yang aktif mencari peluang, menjaga relasi, dan membawa manfaat yang nyata bagi KM FTI.',
  misi = '["Menjaga hubungan dan komunikasi dengan pihak eksternal.","Membuka kolaborasi yang relevan dan bermanfaat bagi KM FTI.","Memperkuat citra positif FTI melalui kegiatan eksternal.","Menjadi jembatan komunikasi antara pihak eksternal dan internal."]'::jsonb,
  subjudul = 'Membangun jejaring kolaborasi lintas kampus, alumni, industri teknologi, dan masyarakat luas.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'eksternal';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Internal berperan menjaga keharmonisan dan solidaritas KM FTI melalui komunikasi, koordinasi, serta kegiatan yang mempererat hubungan antar mahasiswa, himpunan, dan UKMF. Dinas ini mendorong terciptanya lingkungan yang terbuka, kolaboratif, dan saling mendukung.',
  visi = 'Mewujudkan Dinas Internal yang mampu menyatukan langkah dan menjaga keterhubungan yang kuat di internal Keluarga Mahasiswa FTI, sehingga kehidupan KM FTI berjalan harmonis dan kolaboratif.',
  misi = '["Membangun komunikasi internal yang efektif.","Memperkuat solidaritas dan kekeluargaan KM FTI.","Menciptakan lingkungan yang terbuka, suportif, dan harmonis."]'::jsonb,
  subjudul = 'Perekat keharmonisan, konsolidasi, dan sinergi bersama Himpunan dan UKM di lingkungan FTI.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'internal';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Kastrat berperan sebagai pusat kajian dan penggerak advokasi melalui riset berbasis data, analisis kritis, serta strategi aksi yang responsif terhadap isu teknologi dan sosial. Dinas ini mendorong literasi, diskusi, dan kepedulian mahasiswa serta mengawal aspirasi di tingkat kampus hingga nasional.',
  visi = 'Menjadi lokomotif pergerakan mahasiswa yang kritis, berbasis data dan riset, progresif, serta humanis.',
  misi = '["Menghasilkan kajian berbasis data dan objektif.","Mengembangkan advokasi dan gerakan digital.","Responsif terhadap isu teknologi dan sosial.","Membangun ruang diskusi dan sinergi intelektual.","Mengawal aspirasi mahasiswa secara strategis."]'::jsonb,
  subjudul = 'Pusat analisis intelektual, telaah kebijakan publik, advokasi kesetaraan, dan pergerakan kritis mahasiswa.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'kastrat';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Media Informasi Kreatif merupakan salah satu unit kerja dinas dalam struktur BEM KM FTI UNAND yang bertugas mengelola seluruh aspek komunikasi visual dan digital serta menyediakan platform untuk publikasi informasi seputar kegiatan BEM KM FTI Universitas Andalas, kepada seluruh civitas akademika di dalam dan diluar lingkungan Fakultas Teknologi Informasi.',
  visi = 'Menjadi dinas yang proaktif dan inovatif dalam pengelolaan konten multimedia, serta menjadi pusat informasi terpercaya bagi masyarakat dan seluruh civitas akademika Fakultas Teknologi Informasi Universitas Andalas.',
  misi = '["Menyediakan informasi yang akurat dan terkini.","Membangun citra positif BEM KM FTI.","Menghadirkan konten kreatif dan inspiratif.","Membangun sinergi dan kolaborasi dalam publikasi informasi.","Menampung aspirasi dan kritik mahasiswa.","Mengembangkan minat dan bakat mahasiswa di bidang media kreatif."]'::jsonb,
  subjudul = 'Etalase visual, arsitek konten kreatif, videografi, dan manajemen saluran informasi digital kabinet.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'medinkraf';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas PSDM berperan dalam mengembangkan potensi mahasiswa melalui program pembinaan, pengembangan hardskill, softskill, dan kepemimpinan. PSDM mendorong mahasiswa untuk aktif, berprestasi, adaptif, serta membangun kebersamaan di lingkungan KM FTI.',
  visi = 'Mewujudkan BEM KM FTI UNAND sebagai pusat pembentukan pribadi yang bertaqwa, berprestasi, mampu bekerja sama, dan inspiratif melalui upaya dalam meningkatkan potensi dan karakter mahasiswa sejati dalam organisasi demi mewujudkan Tridharma Perguruan Tinggi.',
  misi = '["Meningkatkan keaktifan mahasiswa dalam kegiatan dan organisasi.","Memfasilitasi pengembangan potensi dan kompetensi mahasiswa.","Mengembangkan kepemimpinan yang kolaboratif dan inspiratif.","Membangun kedekatan, kebersamaan, dan komunikasi dengan KM FTI."]'::jsonb,
  subjudul = 'Kawah candradimuka penempaan karakter, kepemimpinan, dan kaderisasi penerus estafet pergerakan.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'psdm';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Ristek berperan mendorong budaya riset dan inovasi teknologi di FTI UNAND melalui kajian berbasis data, pengembangan pengetahuan, serta pemanfaatan teknologi untuk mendukung kemajuan akademik dan organisasi.',
  visi = 'Menjadikan Dinas Riset dan Teknologi BEM KM FTI UNAND sebagai pusat pengembangan riset dan kajian teknologi yang kritis, inovatif, dan berkelanjutan guna mendukung budaya akademik serta kemajuan intelektual KM FTI UNAND.',
  misi = '["Mengembangkan budaya riset dan berpikir ilmiah.","Menghasilkan kajian dan publikasi teknologi yang relevan.","Mendorong pemanfaatan teknologi untuk akademik dan organisasi.","Mengelola data, pengetahuan, dan arsip riset secara terstruktur.","Meningkatkan kapasitas riset dan penulisan ilmiah anggota."]'::jsonb,
  subjudul = 'Katalisator riset inovatif, kompetisi IT, podcast teknologi, dan repositori karya ilmiah civitas akademika.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'ristek';

UPDATE public.dinas_biro
SET
  deskripsi = 'Dinas Sosmasling berfokus pada pengabdian masyarakat serta kepedulian terhadap isu sosial dan lingkungan. Melalui program sosial, edukatif, dan berkelanjutan, Sosmasling mendorong empati, solidaritas, dan kepedulian mahasiswa melalui aksi nyata dan kolaborasi dengan berbagai pihak.',
  visi = 'Mewujudkan Dinas Sosial dan Masyarakat Lingkungan sebagai wadah yang aktif, peduli, dan responsif dalam meningkatkan kontribusi mahasiswa FTI terhadap isu sosial dan lingkungan.',
  misi = '["Menyelenggarakan program kerja yang berfokus pada kepedulian sosial dan pelestarian lingkungan.","Menumbuhkan empati, solidaritas, dan kepekaan sosial mahasiswa FTI.","Membangun dan memperluas kerja sama dengan pihak internal maupun eksternal.","Mengedukasi mahasiswa terkait isu sosial dan lingkungan secara berkelanjutan"]'::jsonb,
  subjudul = 'Saluran dedikasi sosial, digitalisasi desa binaan, aksi tanggap kebencanaan, dan pelestarian lingkungan hidup.'
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'sosmasling';

-- Hapus sample placeholder yang tidak ada di daftar resmi program Vismayakriya
DELETE FROM public.programs
WHERE kabinet_id = '11111111-1111-4111-8111-111111111111' AND slug = 'fti-hackathon';

-- ============================================================================
-- H. Seed Lengkap 65 Program Kerja Resmi Kabinet Vismayakriya
-- ============================================================================
INSERT INTO public.programs (
  id, kabinet_id, dinas_id, nama, slug, deskripsi, kategori, tanggal, lokasi,
  status, dokumentasi_url, tags, objectives, activity_format, target_audience,
  is_featured, is_published
) VALUES
  ('44444444-4444-4444-8444-444444440001', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Maternal (Manajemen Kinerja Internal)', 'maternal', 'Menjaga kebersihan dan kerapian sekretariat melalui sistem piket rutin serta penyusunan SOP dan PAP guna menciptakan lingkungan kerja yang nyaman dan teratur.', 'Administrasi & Internal', 'Selama Kepengurusan', 'Sekretariat BEM KM FTI UNAND', 'Berjalan', '', '["Audkes","Piket","SOP","PAP","Disiplin"]'::jsonb, '["Program rutin pemeliharaan kebersihan dan kerapian ruang kesekretariatan BEM KM FTI UNAND sebagai penunjang kenyamanan dan produktivitas kerja pengurus."]'::jsonb, 'Menetapkan jadwal piket dan sistem absensi, melakukan pemantauan serta evaluasi, pemberian sanksi bagi yang tidak melaksanakan tugas, serta penyusunan dan distribusi SOP dan PAP sebagai pedoman kerja pengurus, terdapat juga sistem poin untuk setiap pengurus BEM KM FTI UNAND.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440002', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Sentra Arsip', 'sentra-arsip', 'Mengelola surat masuk dan surat keluar serta inventaris BEM KM FTI UNAND secara tertib. Program ini juga mencakup pengelolaan seluruh barang inventaris BEM KM FTI UNAND secara rapi dan terdata.', 'Administrasi', 'Selama Kepengurusan', 'Sekretariat BEM KM FTI UNAND', 'Berjalan', '', '["Audkes","Arsip","Surat","Inventaris"]'::jsonb, '["Program pengelolaan administrasi surat masuk dan keluar serta inventaris BEM KM FTI UNAND secara tertib dan terorganisir selama masa kepengurusan."]'::jsonb, 'Melakukan pencatatan dan pengarsipan surat masuk–keluar menggunakan Microsoft Excel, berkoordinasi dengan pengurus terkait administrasi surat, melakukan pelabelan dan pengelolaan inventaris secara tertib dan terorganisir, termasuk dalam hal pengadaan barang, serta pemeliharaan barang yang ada pada inventaris BEM KM FTI UNAND.', 'Surat-surat dan inventaris di dalam Sekretariat BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440003', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Internal Performance Review', 'internal-performance-review', 'Memberikan evaluasi menyeluruh terhadap progress program kerja yang telah terlaksana dari setiap dinas dan biro dalam BEM KM FTI UNAND 2025/2026.', 'Evaluasi & Audit', '3x Selama Kepengurusan', 'Ruangan Kelas & Online Meeting', 'Berjalan', '', '["Audkes","Evaluasi","Audit","Kinerja"]'::jsonb, '["Program evaluasi berkala terhadap progress program kerja dan kendala yang dihadapi setiap dinas dan biro dalam BEM KM FTI UNAND 2025/2026."]'::jsonb, 'Evaluasi pengurus dilaksanakan melalui pertemuan seluruh pengurus BEM KM FTI UNAND 2025/2026. Pertemuan ini mencakup evaluasi pelaksanaan program kerja setiap dinas dan biro, serta penilaian kinerja seluruh pengurus sebagai bentuk pengukuran pencapaian selama kepengurusan berlangsung.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440004', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Harmoni Vismayakriya', 'harmoni-vismayakriya', 'Sebagai sarana refreshing sekaligus mempererat kebersamaan dan kedekatan antar seluruh pengurus BEM KM FTI UNAND 2025/2026.', 'Internal & Keakraban', '2x Selama Kepengurusan', 'Lapangan Golf, Pantai, dll.', 'Terlaksana', '', '["Audkes","Refreshing","Kebersamaan","Soliditas"]'::jsonb, '["Program kegiatan nonformal sebagai sarana refreshing sekaligus mempererat kebersamaan dan hubungan antar seluruh pengurus BEM KM FTI UNAND 2025/2026."]'::jsonb, 'Penyelenggaraan kegiatan pertemuan seluruh pengurus BEM KM FTI UNAND 2025/2026 dalam suasana nonformal sebagai sarana membangun komunikasi yang baik, mempererat kebersamaan, dan memperkuat soliditas antar pengurus melalui rangkaian kegiatan yang bersifat rekreatif dan menyenangkan.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440005', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Staff of The Month', 'sotm', 'Program apresiasi bulanan bagi pengurus BEM KM FTI UNAND 2025/2026 yang menunjukkan kinerja dan dedikasi terbaik selama masa kepengurusan.', 'Apresiasi', '1x Setiap Bulan', 'Akun Instagram BEM KM FTI & Mading Sekretariat', 'Berjalan', '', '["Audkes","Apresiasi","Reward","Motivasi"]'::jsonb, '["Program apresiasi yang bertujuan menghargai pencapaian dan menumbuhkan semangat serta motivasi seluruh pengurus BEM KM FTI UNAND 2025/2026 dalam menjalankan tanggung jawabnya."]'::jsonb, 'Program Staff of the Month merupakan bentuk apresiasi bagi satu pengurus terpilih yang menunjukkan kinerja terbaik, dengan penghargaan berupa publikasi pada Instagram dan mading FTI serta uang tunai atas kesepakatan bersama.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440006', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Ornament (Organizational Development)', 'ornament', 'Meningkatkan mutu dan pemahaman organisasi bagi seluruh pengurus BEM KM FTI UNAND 2025/2026, sekaligus membangun kesadaran akan peran dan tanggung jawab dalam kepengurusan.', 'Pengembangan Organisasi', 'Agustus 2026', 'Ruang Seminar', 'Terlaksana', '', '["Audkes","Wawasan","Organisasi","Upgrade"]'::jsonb, '["Meningkatkan pemahaman, wawasan, dan kemampuan organisasi pengurus BEM KM FTI UNAND, serta menumbuhkan kesadaran, tanggung jawab, dan semangat dalam menjalankan kepengurusan secara optimal."]'::jsonb, 'Kegiatan ini dilaksanakan dalam bentuk pertemuan seluruh pengurus BEM KM FTI UNAND 2025/2026 yang bersifat semi formal, menghadirkan pemateri berpengalaman guna meningkatkan wawasan, kemampuan organisasi, dan membangun semangat kepengurusan secara menyeluruh.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440007', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Jejak Pengabdian', 'jejak-pengabdian', 'Program penutup kepengurusan sebagai bentuk apresiasi dan kenangan bersama atas dedikasi seluruh pengurus BEM KM FTI UNAND 2025/2026 selama menjalankan amanah kepengurusan.', 'Penutupan Kepengurusan', 'Di Akhir Kepengurusan', 'Convention Hall', 'Akan Datang', '', '["Audkes","Perpisahan","Apresiasi","Kenangan"]'::jsonb, '["Program penutup kepengurusan sebagai ungkapan terima kasih dan apresiasi kepada seluruh pengurus BEM KM FTI UNAND 2025/2026 atas dedikasi yang telah diberikan selama masa kepengurusan."]'::jsonb, 'Rangkaian kegiatan sebagai bentuk perayaan dan ungkapan terima kasih kepada seluruh pengurus BEM KM FTI UNAND 2025/2026 atas dedikasi dan amanah yang telah dijalankan selama masa kepengurusan.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440008', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'Certificate of Service', 'certificate-of-service', 'Program pemberian sertifikat kepada seluruh pengurus aktif BEM KM FTI UNAND 2025/2026 sebagai bukti pengakuan atas kontribusi dan dedikasi selama masa kepengurusan.', 'Penghargaan Resmi', 'Di Akhir Kepengurusan', 'Sekretariat BEM KM FTI UNAND', 'Akan Datang', '', '["Audkes","Sertifikat","Penghargaan","Legalitas"]'::jsonb, '["Program pemberian sertifikat sebagai bentuk penghargaan resmi kepada seluruh pengurus BEM KM FTI UNAND 2025/2026 atas kinerja dan kontribusi selama masa kepengurusan."]'::jsonb, 'Melakukan pendataan seluruh pengurus BEM KM FTI UNAND beserta dinas/biro dan jabatannya, dilanjutkan dengan pencetakan dan pembagian sertifikat kepada seluruh anggota aktif pada akhir masa kepengurusan.', 'Pengurus BEM KM FTI UNAND 2025/2026', false, true),
  ('44444444-4444-4444-8444-444444440009', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222201', 'VisMart', 'vismart', 'Kegiatan penjualan kebutuhan KM FTI UNAND secara offline di sekretariat guna memudahkan seluruh KM FTI UNAND dalam memenuhi kebutuhannya.', 'Usaha Mandiri', 'Selama Kepengurusan', 'Sekretariat BEM KM FTI UNAND', 'Berjalan', '', '["Audkes","Kantin","Offline","Layanan"]'::jsonb, '["Mempermudah pemenuhan kebutuhan KM FTI UNAND melalui penyediaan barang secara langsung di sekretariat dengan sistem yang terorganisir dan efisien."]'::jsonb, 'Menyediakan makanan ringan dan minuman bagi mahasiswa FTI UNAND, dengan pengecekan dan penambahan produk setiap minggu, pencatatan pengeluaran dan pemasukan, stok produk, serta akumulasi untung rugi secara berkala.', 'Mahasiswa Fakultas Teknologi Informasi', false, true),
  ('44444444-4444-4444-8444-444444440010', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'RUKES (Ruang Kesenian)', 'rukes', 'Ruang Kegiatan Seni (RUKES) merupakan program kerja Bidang Kesenian dan Olahraga (KSO) yang menjadi wadah bagi mahasiswa FTI untuk menyalurkan dan mengembangkan minat serta bakat di bidang seni, khususnya seni tari. Kegiatan ini berfokus pada latihan rutin dan persiapan penampilan untuk mendukung berbagai acara fakultas maupun kegiatan BEM.', 'Seni & Seni Tari', 'Selama Kepengurusan', 'PKM Fakultas Teknologi Informasi', 'Berjalan', '', '["KSO","Seni","Tari","Penampilan"]'::jsonb, '["Menjadi wadah bagi mahasiswa FTI dalam mengembangkan minat dan bakat di bidang seni tari, serta menyediakan pengisi acara yang menarik yang dapat memeriahkan suatu acara fakultas."]'::jsonb, 'Melaksanakan latihan intensif sebulan sebelum penampilan (3-4 minggu), disertai pemantauan dan pengontrolan latihan melalui absensi, serta menampilkan pertunjukan pada acara besar Fakultas maupun event BEM.', 'Seluruh mahasiswa Fakultas Teknologi Informasi', false, true),
  ('44444444-4444-4444-8444-444444440011', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'RUKO (Ruang Kegiatan Olahraga)', 'ruko', 'Ruang Kegiatan Olahraga merupakan wadah bagi mahasiswa FTI untuk menyalurkan minat di bidang olahraga, khususnya basket dan futsal. Kegiatan ini dilakukan secara rutin, dalam rangka mempersiapkan untuk lomba atau turnamen yang melibatkan perwakilan fakultas.', 'Olahraga', 'Basket: Setiap Kamis | Futsal: Setiap Rabu', 'Basket: Ampang Arena Basketball / HBT | Futsal: KM Futsal / 777 Futsal', 'Berjalan', '', '["KSO","Basket","Futsal","Latihan"]'::jsonb, '["Menjadi wadah bagi mahasiswa FTI di bidang olahraga."]'::jsonb, 'Latihan Rutin.', 'Mahasiswa Fakultas Teknologi Informasi', false, true),
  ('44444444-4444-4444-8444-444444440012', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'FTI CUP', 'fti-cup', 'Turnamen futsal dan basket antar perwakilan angkatan dan jurusan di FTI, yang bertujuan sebagai wadah kompetisi dan kebersamaan antar mahasiswa.', 'Turnamen Olahraga', 'November 2026', 'Menyesuaikan', 'Akan Datang', '', '["KSO","Turnamen","Futsal","Basket"]'::jsonb, '["Meningkatkan sportivitas dan semangat kompetisi mahasiswa, mempererat hubungan antar mahasiswa FTI, serta menjadi sarana penyaluran minat dan bakat di bidang olahraga."]'::jsonb, 'Turnamen futsal dan basket antar mahasiswa FTI', 'Mahasiswa FTI', true, true),
  ('44444444-4444-4444-8444-444444440013', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222202', 'FTI SPORT', 'fti-sport', 'FTI sport merupakan kegiatan olahraga yang diselenggarakan untuk mahasiswa BEM FTI sebagai sarana menyalurkan minat dan bakat di bidang olahraga. Kegiatan ini juga bertujuan untuk mempererat hubungan antara anggota BEM KM FTI melalui aktivitas yang sehat dan kebersamaan.', 'Olahraga Pengurus', '2 bulan sekali (Juni, Agustus, Oktober, November)', 'Lapangan Queen', 'Berjalan', '', '["KSO","Olahraga","Sehat","Kebersamaan"]'::jsonb, '["Menyalurkan minat dan bakat pengurus BEM FTI di bidang olahraga.","Meningkatkan kebersamaan dan solidaritas antar pengurus BEM KM FTI UNAND.","Mendorong gaya hidup sehat di lingkungan BEM KM FTI."]'::jsonb, 'Kegiatan olahraga bersama.', 'Pengurus BEM KM FTI UNAND', false, true),
  ('44444444-4444-4444-8444-444444440014', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'DataBase', 'database', 'Sebagai media layanan dalam menampung data (permasalahan UKT, KIP-K, Magang dan beasiswa ) mahasiswa FTI).', 'Data & Pendataan', 'Selama Masa Kepengurusan', 'Google Form, Google Drive.', 'Berjalan', '', '["Adkesma","Database","Survei","UKT"]'::jsonb, '["Data digunakan sebagai alat pembantu untuk menyelesaikan permasalahan di KM FTI."]'::jsonb, 'Pelaksanaan survei kepada KM FTI guna mengumpulkan data.', 'KM FTI.', false, true),
  ('44444444-4444-4444-8444-444444440015', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Sekawan', 'sekawan', 'Kegiatan seminar yang dilakukan untuk mahasiswa FTI terkait persiapan mengikuti program beasiswa dan seminar terkait prospek kerja lulusan FTI serta menyebar informasi seminar seputar kemahasiswaan.', 'Seminar Kemahasiswaan', 'Juni & Oktober', 'Seminar F Universitas Andalas, Via Gmeet/Zoom', 'Berjalan', '', '["Adkesma","Seminar","Beasiswa","Magang"]'::jsonb, '["Pengenalan lembaga penyedia beasiswa serta perusahaan target tempat magang agar meningkatkan persentase kemungkinan diterimanya KM FTI dalam beasiswa dan company tempat magang terkait."]'::jsonb, 'Pelaksanaan seminar dengan tema prospek kerja dan beasiswa.', 'Mahasiswa Fakultas Teknologi Informasi.', true, true),
  ('44444444-4444-4444-8444-444444440016', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Interscholar', 'interscholar', 'Membagikan dan mensosialisasikan Info-info terkait beasiswa dan magang baik dari dalam maupun luar universitas, negeri maupun swasta.', 'Informasi Beasiswa', 'Selama Masa Kepengurusan.', 'Instagram, WhatsApp.', 'Berjalan', '', '["Adkesma","Beasiswa","Magang","Info"]'::jsonb, '["Mempercepat penyebaran informasi terhadap KM FTI"]'::jsonb, 'Membagikan dan mensosialisasikan Info-info terkait beasiswa dan magang baik dari dalam maupun luar universitas, negeri maupun swasta.', 'Mahasiswa KM FTI.', false, true),
  ('44444444-4444-4444-8444-444444440017', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'IPK+', 'ipk-plus', 'Sebagai sarana penyimpanan soal-soal ujian, e-book, cheatsheet, dan materi untuk membantu mahasiswa FTI dalam perkuliahan.', 'Akademik & Belajar', 'H-5 UTS/UAS', 'Google Drive', 'Berjalan', '', '["Adkesma","Bank Soal","E-Book","Materi"]'::jsonb, '["Membantu mahasiswa KM FTI mendapatkan akses lebih mudah kepada bahan belajar yang dapat meningkatkan nilai akademik."]'::jsonb, 'Pengumpulan e-book, soal-soal latihan, UTS dan UAS dalam satu database open access untuk seluruh mahasiswa KM FTI.', 'Mahasiswa Fakultas Teknologi Informasi.', false, true),
  ('44444444-4444-4444-8444-444444440018', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Sahabat FTI', 'sahabat-fti', 'Sebagai layanan untuk mahasiswa FTI bisa menyampaikan permasalahan atau keluh kesah yang menghambat perkuliahan.', 'Advokasi & Layanan', 'Selama Kepengurusan', 'WhatsApp', 'Terlaksana', '', '["Adkesma","Advokasi","Keluh Kesah","Aspirasi"]'::jsonb, '["ADKESMA menjadi sarana penampungan aspirasi dan keluh kesah mahasiswa sehingga permasalahan di lingkungan KM FTI"]'::jsonb, 'ADKESMA menjadi pusat aduan mahasiswa KM FTI untuk menyampaikan aspirasi serta permasalahan yang dirasa menghambat selama masa perkuliahan.', 'Mahasiswa KM FTI.', false, true),
  ('44444444-4444-4444-8444-444444440019', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Mabacare', 'mabacare', 'Sebagai media layanan dengan melakukan pendataan mahasiswa baru dan memberikan bantuan serta edukasi mengenai hal-hal yang berkaitan dengan Fakultas Teknologi Informasi kepada mahasiswa baru', 'Layanan Mahasiswa Baru', 'Minggu ke 1 April s/d Minggu ke 1 September', 'Instagram, WhatsApp Group.', 'Terlaksana', '', '["Adkesma","Maba","Pendataan","Edukasi"]'::jsonb, '["Mempercepat alur informasi kepada mahasiswa baru dan meminimalisir misinformasi."]'::jsonb, 'Media layanan dengan melakukan pendataan mahasiswa baru, dan memberikan bantuan serta edukasi mengenai hal-hal yang berkaitan dengan Fakultas Teknologi Informasi kepada Mahasiswa Baru.', 'Mahasiswa Baru  FTI.', false, true),
  ('44444444-4444-4444-8444-444444440020', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Advotalk', 'advotalk', 'Sarana advokasi permasalahan mahasiswa dan audiensi terkait informasi-informasi akademik yang akan disampaikan kepada mahasiswa Teknologi Informasi.', 'Audiensi Akademik', 'Selama Masa Kepengurusan', 'Fakultas Teknologi Informasi', 'Berjalan', '', '["Adkesma","Advotalk","Audiensi","Akademik"]'::jsonb, '["Bentuk cepat tanggap ADKESMA dalam penyelesaian masalah di lingkungan KM FTI sebelum diselesaikan di tingkat lebih serius."]'::jsonb, 'Bincang singkat secara semi-formal dengan para petinggi di lingkungan KM FTI dalam rangka mendiskusikan permasalahan ringan di lingkungan KM FTI.', 'Mahasiswa KM FTI.', false, true),
  ('44444444-4444-4444-8444-444444440021', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222203', 'Vismacare', 'vismacare', 'Sebagai sarana untuk menyalurkan sumbangan untuk mahasiswa yang terkendala UKT', 'Bantuan Finansial', '1x Dalam Masa Kepengurusan (Mendekati Pembayaran UKT)', 'Whatsapp, Instagram', 'Berjalan', '', '["Adkesma","UKT","Donasi","Sumbangan"]'::jsonb, '["Membantu menyelesaikan permasalah UKT bagi KM FTI yang terkendala."]'::jsonb, 'Mengadakan open donasi dan menyalurkan hasil donasi kepada Mahasiswa KM FTI yang terkendala dalam permasalahan UKT.', 'Mahasiswa KM FTI.', false, true),
  ('44444444-4444-4444-8444-444444440022', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'BEM Visit', 'bem-visit', 'Memperkenalkan FTI serta menjalin silaturahmi dengan BEM KM Fakultas lain maupun organisasi, baik di lingkungan UNAND maupun di luar UNAND', 'Diplomasi & Relasi', 'April 2026 - September 2026', 'Universitas Andalas', 'Berjalan', '', '["Eksternal","Diplomasi","BEM Visit","Silaturahmi"]'::jsonb, '["Memperkenalkan FTI, menjalin silaturahmi dan melakukan sharing session dengan BEM KM Fakultas lain/organisasi, baik yang didalam UNAND maupun diluar UNAND."]'::jsonb, 'Melakukan kegiatan mengunjungi dan dikunjungi oleh BEM KM FTI ke BEM KM lain/organisasi yang ada di kampus maupun luar kampus dan melakukan diskusi untuk mempererat hubungan kedepannya.', 'BEM Fakultas/Organisasi di UNAND atau diluar UNAND', true, true),
  ('44444444-4444-4444-8444-444444440023', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Explore FTI', 'explore-fti', 'Memperkenalkan FTI kepada siswa sekolah dari akademis sampai non-akademis dan Memotivasi siswa untuk mau melanjutkan pendidikan ke jenjang berikutnya.', 'Promosi & Sosialisasi', 'Agustus-September 2026', 'SMA 2 Padang, SMA 3 Padang, SMA 1 Pariaman (Opsional)', 'Akan Datang', '', '["Eksternal","SMA","Promosi","Jurusan"]'::jsonb, '["Memperkenalkan FTI kepada siswa sekolah serta menarik minat mereka untuk melanjutkan pendidikan di bidang terkait."]'::jsonb, 'Memberikan edukasi kepada siswa dan siswi kelas XII terkait pentingnya peran teknologi dan mempromosikan Fakultas Teknologi Informasi serta ketiga jurusan didalamnya.', 'Siswa/i SLTA Sederajat', false, true),
  ('44444444-4444-4444-8444-444444440024', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Media Partner', 'media-partner', 'Media partner merupakan kegiatan yang mempromosikan suatu kegiatan yang diadakan oleh FTI dan lembaga lain sebagai bentuk kerjasama sesuai dengan kesepakatan yang di buat serta mencari mitra kerjasama (partnership) untuk mendapatkan keuntungan bagi BEM KM FTI', 'Kemitraan', 'Selama periode kepengurusan.', 'Universitas Andalas', 'Berjalan', '', '["Eksternal","Media Partner","Kerjasama","Partnership"]'::jsonb, '["Membangun kerja sama strategis dengan berbagai pihak guna mendukung keberlangsungan dan pengembangan kegiatan FTI."]'::jsonb, 'Media partner merupakan kegiatan yang mempromosikan suatu kegiatan yang diadakan oleh FTI dan lembaga lain sebagai bentuk kerjasama sesuai dengan kesepakatan yang dibuat.', 'Pihak partnership dan sosial media BEM.', false, true),
  ('44444444-4444-4444-8444-444444440025', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'FTI Reconnect', 'fti-reconnect', 'Menjalin tali silaturahmi bersama alumni serta mendapat insight baru mengenai dunia kerja/ kehidupan setelah menamatkan perkuliahan.', 'Alumni Insight', 'Oktober 2026', 'Gedung seminar/gedung kelas Universtas Andalas', 'Akan Datang', '', '["Eksternal","Alumni","IKA FTI","Dunia Kerja"]'::jsonb, '["Memperkuat relasi dengan alumni dan memberikan perspektif mengenai dunia kerja setelah perkuliahan."]'::jsonb, 'Mengadakan temu ramah/forum diskusi bersama alumni. Dengan ditetapkannya sebuah tema dari acara “Alumni Insight” hingga dapat menjalin hubungan baik melalui seminar dengan mengundang IKA FTI.', 'IKA FTI UNAND dan KM FTI', false, true),
  ('44444444-4444-4444-8444-444444440026', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'FTI FutureLink', 'fti-futurelink', 'Memperkenalkan FTI serta menjalin silaturahmi dan kerjasama serta mendapat gambaran mengenai perusahaan, budaya kerja perusahaan dan rekrutmen karyawan terutama untuk lulusan FTI.', 'Kunjungan Industri', 'Oktober 2026', 'Kominfo, PT. Semen Padang', 'Akan Datang', '', '["Eksternal","Industri","Perusahaan","Rekrutmen"]'::jsonb, '["Membangun hubungan dengan pihak industri sekaligus memberikan wawasan mengenai dunia kerja, budaya perusahaan, dan peluang karir bagi lulusan FTI."]'::jsonb, 'Melakukan kunjungan ke Perusahaan yang memanfaatkan teknologi informasi untuk menambah relasi, pengalaman dan pengetahuan terkait dunia kerja.', 'Perusahaan atau start up yang memanfaatkan teknologi informasi.', false, true),
  ('44444444-4444-4444-8444-444444440027', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222204', 'Delegasi', 'delegasi', 'Mewakili serta memenuhi undangan dari pihak eksternal, seperti organisasi mahasiswa, instansi, maupun lembaga lainnya, sebagai bentuk representasi BEM untuk menjalin komunikasi, memperluas relasi, serta menjaga citra FTI di lingkungan eksternal.', 'Representasi BEM', 'Selama masa kepengurusan.', 'Fleksibel sesuai dengan lokasi yang diselenggarakan oleh pihak pengundang.', 'Berjalan', '', '["Eksternal","Delegasi","Representasi","Undangan"]'::jsonb, '["Mewakili BEM dalam menjalin komunikasi, memperluas relasi, serta mengikuti berbagai agenda yang diselenggarakan oleh pihak pengundang."]'::jsonb, 'Mengirim perwakilan untuk menghadiri berbagai agenda eksternal yang dilaksanakan di lingkungan universitas andalas maupun di luar kampus sesuai lokasi yang ditentukan.', 'Pihak - pihak yang mengundang BEM KM FTI, baik dari dalam maupun luar lingkungan Universitas Andalas.', false, true),
  ('44444444-4444-4444-8444-444444440028', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Bakti FTI', 'bakti-fti', 'Kegiatan untuk memperkenalkan hal terkait kemahasiswaan, organisasi, maupun lingkungan belajar di Fakultas Teknologi Informasi kepada mahasiswa baru.', 'Orientasi Kampus', '14 & 17 Agustus 2026', 'Seminar E, F dan Aula Pasca Sarjana (Hari 1) | Gedung Serbaguna Hukum (Hari 2)', 'Terlaksana', '', '["Internal","Bakti","Maba","Orientasi"]'::jsonb, '["Untuk memperkenalkan hal terkait kemahasiswaan, organisasi, maupun lingkungan belajar di Fakultas Teknologi Informasi kepada mahasiswa baru."]'::jsonb, 'Pembentukan panitia Bakti FTI 2026, koordinasi rutin dengan panitia, dan mengawasi jalannya kegiatan BAKTI FTI yang dilaksanakan oleh kepanitian angkatan 2024.', 'Mahasiswa baru FTI angkatan 2026', true, true),
  ('44444444-4444-4444-8444-444444440029', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'VisGo', 'visgo', 'Melaksanakan kegiatan gotong royong dalam menjaga PKM yang dilaksanakan bersama oleh lembaga-lembaga di lingkungan FTI. Kegiatan ini dilakukan melalui pembersihan PKM secara bersama-sama sebagai bentuk kerja bersama dalam merawat ruang kegiatan mahasiswa.', 'Gotong Royong', 'VisGo 1: 9 September 2026', 'PKM FTI', 'Berjalan', '', '["Internal","VisGo","Goro","PKM"]'::jsonb, '["Mewujudkan lingkungan PKM FTI yang bersih dan nyaman serta mempererat kerja sama antar anggota BEM KM FTI dengan lembaga dan UKMF di FTI."]'::jsonb, 'Membersihkan PKM FTI secara gotong royong serta memastikan goro terlaksana secara kekeluargaan dan saling tolong menolong.', 'BEM KM FTI dan lembaga atau UKMF di FTI.', false, true),
  ('44444444-4444-4444-8444-444444440030', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'FTI Parade', 'fti-parade', 'Kegiatan arak-arak dengan menggabungkan ketiga himpunan dan membawa nama FTI untuk menyambut wisudawan FTI sekaligus menjadi sarana mempererat rasa kebersamaan antar KM FTI.', 'Selebrasi Wisuda', 'Wisuda II - V Selama masa Kepengurusan', 'Auditorium menuju FTI', 'Berjalan', '', '["Internal","Parade","Wisuda","Kebersamaan"]'::jsonb, '["Untuk melepas wisudawan dan sebagai sarana silaturahmi antara KM FTI dan wisudawan yang akan dilepas."]'::jsonb, 'Melepas wisudawan dengan mengantarkan wisudawan dari Auditorium menuju FTI serta memeriahkan wisuda FTI oleh KM FTI.', 'KM FTI', false, true),
  ('44444444-4444-4444-8444-444444440031', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'InKor', 'inkor', 'Sebuah forum yang mewadahi ORMAWA di FTI untuk berdiskusi dan berkoordinasi terkait isu, saran, rencana terkait permasalahan yang ada di lingkungan FTI.', 'Koordinasi Ormawa', 'InKor 1: Kamis, 23 April 2026 | InKor 2: Kamis, 20 Agustus 2026', 'Ruang Rapat FTI', 'Terlaksana', '', '["Internal","InKor","Ormawa","Diskusi"]'::jsonb, '["Menjalin komunikasi dan koordinasi antar lembaga yang ada di FTI."]'::jsonb, 'Melakukan diskusi terkait isu/permasalahan, menemukan solusi antar lembaga, dan mewadahi setiap aspirasi lembaga di lingkup FTI.', 'Lembaga yang ada di FTI', false, true),
  ('44444444-4444-4444-8444-444444440032', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Kalender FTI', 'kalender-fti', 'Penyusunan dan pendataan kegiatan ormawa dalam bentuk kalender bulanan. Kalender ini akan dipublikasikan pada sosial media BEM KM FTI dan berfungsi sebagai media informasi terkait jadwal kegiatan ormawa serta mudah diakses oleh KM FTI.', 'Informasi Ormawa', 'Awal setiap bulan selama masa kepengurusan', 'Instagram BEM KM FTI', 'Berjalan', '', '["Internal","Kalender","Agenda","Medsos"]'::jsonb, '["Menyediakan informasi jadwal kegiatan ormawa FTI yang terstruktur dan mudah diakses guna meningkatkan keteraturan serta koordinasi antar lembaga."]'::jsonb, 'Melakukan pendataan jadwal proker, follow up pembaruan jadwal bulanan, serta koordinasi potensi bentrokan jadwal kegiatan.', 'Lembaga di FTI', false, true),
  ('44444444-4444-4444-8444-444444440033', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'Graduation Needs', 'graduation-needs', 'Kegiatan yang dilakukan untuk penyediaan barang berupa pembelian salempang dan medali untuk wisudawan/ti FTI dengan tujuan memudahkan wisudawan/ti mempersiapkan acara wisudanya.', 'Layanan Wisuda', 'Wisuda II-V selama kepengurusan.', 'Fakultas Teknologi Informasi', 'Berjalan', '', '["Internal","Wisuda","Selempang","Medali"]'::jsonb, '["Menyediakan kebutuhan wisuda, seperti selempang dan medali untuk wisudawan/ti Fakultas Teknologi Informasi."]'::jsonb, 'Menyediakan selempang dan medali serta penyerahan kepada wisudawan/ti Fakultas Teknologi Informasi.', 'Wisudawan/ti Fakultas Teknologi Informasi.', false, true),
  ('44444444-4444-4444-8444-444444440034', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222205', 'SaMawa', 'samawa', 'Kegiatan kunjungan BEM KM FTI ke HIMA dan UKMF di lingkungan FTI untuk mengenal struktur organisasi serta program kerja yang dijalankan, sekaligus sebagai sarana menjalin silaturahmi dan mempererat hubungan antar lembaga di FTI.', 'Kunjungan Internal', 'SaMawa 1: 31 Agustus 2026 | SaMawa 2: 10 September 2026', 'SaMawa 1: Seminar DSI | SaMawa 2: Ruang G 1.3', 'Berjalan', '', '["Internal","SaMawa","Hima","UKM"]'::jsonb, '["Untuk menjalin silaturahmi antara BEM KM FTI dengan lembaga yang ada di FTI."]'::jsonb, 'Membahas proker masing-masing lembaga, mewadahi aspirasi dan kendala, serta melaksanakan Forum Group Discussion (FGD).', 'Lembaga yang ada di FTI', false, true),
  ('44444444-4444-4444-8444-444444440035', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Diskusi Strategis', 'diskusi-strategis', 'Diskusi Strategis adalah wadah diskusi yang menggunakan metode Focus Group Discussion (FGD) untuk mengawal berbagai isu yang sedang terjadi. Kegiatan ini mencakup diskusi internal melalui BBK (Berpikir Bersama Kastrat), diskusi terbuka bersama warga BEM KM dan Pejabat FTI melalui NOSTALGIA, serta kolaborasi eksternal bersama BEM KM UNAND melalui NOTIS.', 'Kajian & FGD', 'April - November 2026', 'PKM FTI dan PKM UNAND', 'Terlaksana', '', '["Kastrat","FGD","Diskusi","Isu Kampus"]'::jsonb, '["Berdiskusi dengan Metode Focus Group Discussion untuk mengawal isu-isu yang terjadi"]'::jsonb, 'Internal: BBK (Berpikir Bersama Kastrat) | Bersama: NOSTALGIA (Nongkrong Bareng Rakyat) | Eksternal: NOTIS (Nongkrong Kritis bersama BEM KM UNAND & Fakultas lain).', 'BEM KM UNAND, KM FTI, KASTRAT BEM KM FTI dan Masyarakat Umum', true, true),
  ('44444444-4444-4444-8444-444444440036', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'KPK', 'kpk', 'KPK atau Kertas Putih Kastrat berfokus pada pengawasan penuh dan pemantauan secara real-time terhadap tokoh atau permasalahan penting yang memiliki indikasi untuk masuk dalam daftar putih Kastrat. Hasil dari kegiatan ini berupa catatan penting dalam bentuk artikel yang dipublikasikan secara daring melalui Instagram.', 'Pengawasan & Artikel', 'Ketika terdapat isu-isu di lingkungan universitas maupun negara', 'Online Artikel (Linktree & Instagram BEM KM FTI)', 'Berjalan', '', '["Kastrat","KPK","Kertas Putih","Artikel"]'::jsonb, '["Melakukan pengawasan penuh terhadap tokoh/permasalahan yang sedang terjadi secara real time untuk menentukan jalan keluar dari permasalahan tersebut.","Menjadi kunci berkesinambungan untuk pergerakan selanjutnya baik dari kepengurusan kastrat sekarang maupun kepengurusan kastrat selanjutnya."]'::jsonb, 'Memonitoring berbagai tokoh/permasalahan dan membuat catatan penting dalam artikel yang dipublikasikan via Linktree & Instagram BEM KM FTI.', 'Berbagai tokoh dan isu-isu penting dari lingkup fakultas, universitas, hingga pemerintah pusat.', false, true),
  ('44444444-4444-4444-8444-444444440037', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Kajian Strategis', 'kajian-strategis', 'Kajian Strategis bertujuan untuk menumbuhkan pemahaman dan kepedulian terhadap isu politik serta teknologi informasi di kalangan mahasiswa dan masyarakat umum melalui media digital (KASTHINK & KASTALK).', 'Propaganda & Podcast', 'Selama Periode kepengurusan', 'Instagram & Media Digital BEM KM FTI', 'Berjalan', '', '["Kastrat","Kasthink","Kastalk","Podcast"]'::jsonb, '["Memberikan pemahaman dan kepedulian terhadap isu politik yang ada disekitar maupun di masyarakat yang lebih luas.","Memberikan pemahaman dan kepedulian terhadap isu yang berkaitan dengan teknologi informasi."]'::jsonb, 'KASTHINK: Membuat Kajian dan propaganda isu ke sosial media | KASTALK: Membuat podcast terkait isu terkini.', 'Mahasiswa dan khalayak umum.', false, true),
  ('44444444-4444-4444-8444-444444440038', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Kastrat Hypothetica', 'kastrat-hypothetica', 'Kastrat Hypothetica merupakan program yang menelaah berbagai skenario alternatif dari peristiwa faktual untuk menganalisis dampak yang mungkin terjadi jika isu tersebut mengambil arah yang berbeda.', 'Edukasi Kritis', 'Selama Periode kepengurusan', 'Instagram BEM KM FTI', 'Berjalan', '', '["Kastrat","Skenario","Sejarah","Teknologi"]'::jsonb, '["Memberikan pemahaman dan kepedulian terhadap peristiwa sejarah Indonesia dan Dunia serta isu politik melalui penelaahan skenario alternatif.","Memberikan pemahaman dan kepedulian terhadap isu teknologi informasi serta dinamika sosial lainnya."]'::jsonb, 'Menyusun kajian strategis skenario alternatif dari peristiwa faktual dan mempublikasikannya melalui media sosial Instagram.', 'Mahasiswa dan khalayak umum.', false, true),
  ('44444444-4444-4444-8444-444444440039', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'RESTART (Regeneration of Strategic Studies)', 'restart', 'RESTART adalah kegiatan pelatihan intensif yang bertujuan memicu semangat literasi, sikap kritis, dan kepedulian mahasiswa FTI terhadap isu-isu strategis. Program ini terdiri dari Kastrat Academy dan Sospol Day (Simulasi demo).', 'Pelatihan Pergerakan', 'September - November', 'PKM FTI', 'Berjalan', '', '["Kastrat","Restart","Academy","Simulasi Demo"]'::jsonb, '["Kegiatan pelatihan intensif yang bertujuan memicu semangat literasi, Sikap kritis, dan peduli terhadap isu strategis kepada KM FTI"]'::jsonb, 'KASTRAT ACADEMY: Pertemuan pembekalan materi Kajian & Aksi | SOSPOL DAY: Simulasi demonstrasi yang baik dan benar.', 'Mahasiswa FTI dan peserta magang BEM KM FTI (Nexus Muda) 2026 (Wajib).', false, true),
  ('44444444-4444-4444-8444-444444440040', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222206', 'Pergerakan dan Pemberdayaan Perempuan', 'women-care', 'Program ini difokuskan untuk meningkatkan kesadaran terkait isu perempuan sekaligus menciptakan ruang aman yang inklusif di lingkungan FTI. Kegiatannya meliputi Women Care Center, Women’s Corner, dan Women Speak.', 'Ruang Aman & Gender', 'Selama periode kepengurusan', 'Instagram BEM KM FTI UNAND', 'Berjalan', '', '["Kastrat","Women Care","Gender","Ruang Aman"]'::jsonb, '["Mengajak semua perempuan untuk terus maju, inovatif, dan percaya diri, serta meningkatkan kesadaran tentang isu-isu perempuan dan menciptakan ruang aman."]'::jsonb, 'Women Care Center (Tempat pengaduan) | Women''s Corner (Kajian/Edukasi Medsos) | Women Speak (Forum terbuka ruang aman).', 'Perempuan FTI', false, true),
  ('44444444-4444-4444-8444-444444440041', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'FTI Spotlight', 'fti-spotlight', 'Mendokumentasikan seluruh kegiatan fakultas atau BEM KM FTI yang telah terkoordinasi dengan Dinas Medinkraf, baik acara formal maupun nonformal, dalam bentuk foto dan video, untuk diarsipkan secara rapi.', 'Dokumentasi', 'Selama periode kepengurusan', 'Menyesuaikan lokasi kegiatan & Google Drive', 'Berjalan', '', '["Medinkraf","Dokumentasi","Foto","Video"]'::jsonb, '["Mengarsipkan seluruh kegiatan BEM KM FTI secara rapi dan terstruktur serta memastikan ketersediaan bahan visual (foto/video) untuk kebutuhan organisasi."]'::jsonb, 'Melakukan pengambilan foto & video pada setiap kegiatan BEM KM FTI dan mengarsipkan ke penyimpanan Google Drive terstruktur.', 'BEM KM FTI UNAND', false, true),
  ('44444444-4444-4444-8444-444444440042', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Lensa Vismaya', 'lensa-vismaya', 'Mempublikasikan informasi terkait kegiatan atau program dari dinas BEM KM FTI melalui konten kreatif berupa foto, video, dan video perkenalan, sekaligus menyajikan rangkuman kegiatan serta membuat buku tahunan pengurus.', 'Publikasi Kreatif', 'Selama periode kepengurusan', 'Instagram & Media BEM', 'Berjalan', '', '["Medinkraf","Lensa","Recap","Buku Tahunan"]'::jsonb, '["Meningkatkan keterjangkauan informasi BEM KM FTI kepada audiens internal maupun eksternal, serta menyediakan platform informasi yang interaktif."]'::jsonb, 'Mempublikasikan konten kreatif proker, refleksi & evaluasi kegiatan, serta pembuatan buku tahunan pengurus BEM KM FTI.', 'KM FTI UNAND dan Masyarakat Umum', false, true),
  ('44444444-4444-4444-8444-444444440043', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Visma Creative Studio', 'visma-creative-studio', 'Membuat desain visual sebagai sarana komunikasi dan penyebaran informasi kegiatan BEM KM FTI, serta mendukung kebutuhan desain kabinet Vismayakriya selama periode kepengurusan.', 'Desain Grafis', 'Selama periode kepengurusan', 'Aplikasi Desain', 'Berjalan', '', '["Medinkraf","Desain","Visual","Branding"]'::jsonb, '["Membantu branding BEM KM FTI melalui desain kreatif serta mempermudah penyebaran informasi melalui visual yang menarik."]'::jsonb, 'Membuat desain visual sebagai sarana komunikasi dan penyebaran informasi kegiatan BEM KM FTI.', 'KM FTI UNAND dan Masyarakat Umum', true, true),
  ('44444444-4444-4444-8444-444444440044', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'FTI Active Media', 'fti-active-media', 'Mengelola platform media informasi milik BEM KM FTI agar dapat menjadi pusat informasi yang interaktif, terstruktur, dan relevan bagi KM FTI serta lembaga internal fakultas.', 'Manajemen Medsos', 'Selama periode kepengurusan', 'Akun Instagram & YouTube BEM FTI', 'Berjalan', '', '["Medinkraf","Medsos","Instagram","YouTube"]'::jsonb, '["Menjadikan media sosial BEM KM FTI sebagai pusat informasi terpercaya serta meningkatkan engagement dengan KM FTI melalui konten yang menarik."]'::jsonb, 'Mengelola Instagram & YouTube BEM FTI, mengunggah berbagai konten publikasi, serta pembaruan story dan peninjauan pesan.', 'KM FTI UNAND dan Masyarakat Umum', false, true),
  ('44444444-4444-4444-8444-444444440045', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'FTI Media Connect', 'fti-media-connect', 'Melakukan kunjungan dan menjalin kolaborasi publikasi dengan Dinas/Kementerian Media dari BEM fakultas lain untuk memperluas jejaring informasi BEM KM FTI.', 'Jejaring Media', 'Minimal 1 kali dalam kepengurusan', 'Offline / Zoom Meeting', 'Akan Datang', '', '["Medinkraf","Connect","Kolaborasi","Kominfo"]'::jsonb, '["Meningkatkan eksposur BEM KM FTI di media luar kampus dan menjalin relasi dengan media sebagai mitra strategis dalam penyebaran berita."]'::jsonb, 'Melakukan kunjungan dan kolaborasi dengan media fakultas lain untuk memperluas jejaring informasi.', 'Kominfo dari BEM', false, true),
  ('44444444-4444-4444-8444-444444440046', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'VisID', 'visid', 'Melakukan pengadaan identitas visual resmi pengurus BEM KM FTI Kabinet Vismayakriya. Mulai dari proses perancangan desain baju kerja, ID card, dan lanyard, hingga pencarian vendor konveksi dan pendataan pengurus.', 'Identitas Visual Pengurus', 'Awal periode kepengurusan BEM KM FTI Kabinet Vismayakriya.', 'Aplikasi Desain', 'Berjalan', '', '["Medinkraf","VisID","Baker","ID Card"]'::jsonb, '["Pendistribusian baju kerja dan ID card kepada seluruh pengurus BEM KM FTI Kabinet Vismayakriya sebagai identitas resmi selama periode kepengurusan 2025/2026."]'::jsonb, 'Membuat desain baju kerja, ID card, lanyard, memilih vendor/konveksi, pendataan pengurus, dan pembagian atribut.', 'Pengurus BEM KM FTI periode 2025/2026 Kabinet Vismayakriya.', false, true),
  ('44444444-4444-4444-8444-444444440047', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222207', 'Merchandise', 'merchandise', 'Membuat desain serta menyediakan merchandise berupa gelang, stiker, gantungan kunci, pin, tumblr, gift box, dan lainnya.', 'Produk Kreatif', 'Selama periode kepengurusan', 'Aplikasi Desain dan Fakultas Teknologi Informasi', 'Terlaksana', '', '["Medinkraf","Merch","Stiker","Souvenir"]'::jsonb, '["Menyediakan merchandise dengan desain yang kreatif serta bernilai jual dan menemukan vendor yang sesuai dengan kualitas dan anggaran yang tersedia."]'::jsonb, 'Membuat desain merchandise serta mencari vendor untuk melakukan pemesanan merchandise.', 'KM FTI UNAND', false, true),
  ('44444444-4444-4444-8444-444444440048', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'Vismuda (Vismaya Muda)', 'vismuda', 'Sekolah kepemimpinan untuk mahasiswa baru FTI agar bisa merasakan kehidupan berorganisasi di BEM KM FTI, dimana didalamnya terdapat serangkaian kegiatan: Pemberian materi, Simulasi, FGD serta magang di dinas masing-masing.', 'Kaderisasi & Magang', 'September - November 2026', 'Universitas Andalas', 'Berjalan', '', '["PSDM","VisMud","Magang","Kaderisasi"]'::jsonb, '["Membentuk mahasiswa baru FTI yang memiliki jiwa kepemimpinan dan integritas.","Menciptakan generasi penerus di kepengurusan BEM KM FTI berikutnya."]'::jsonb, 'Open Recruitment VisMud, seleksi & penempatan dinas, materi kepemimpinan, pengerjaan Vis book & tugas besar dinas, proker pengabdian global VisMud, dan wisuda VisMud.', 'Mahasiswa/i baru FTI Angkatan 2026', true, true),
  ('44444444-4444-4444-8444-444444440049', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'LKMM-TD FTI 2026', 'lkmm-td-fti-2026', 'Merupakan sebuah kegiatan untuk memberikan pembekalan dalam memahami prinsip-prinsip berorganisasi dan kepemimpinan, serta terampil dalam menyelenggarakan kegiatan kemahasiswaan secara sistematis.', 'Pelatihan Kepemimpinan', 'Pembentukan Panitia: April–Mei 2026 | Pelaksanaan: September 2026', 'Universitas Andalas', 'Terlaksana', '', '["PSDM","LKMMTD","Manajerial","Kepemimpinan"]'::jsonb, '["Memberikan pengetahuan dan menumbuhkan bibit kepemimpinan kepada KM FTI 2026.","Melatih jiwa kepemimpinan dan softskill berorganisasi."]'::jsonb, 'Pembentukan panitia, koordinasi rutin, pengawasan kegiatan LKMM-TD oleh kepanitiaan angkatan 2025, dan implementasi panduan kaderisasi BEM KM UNAND.', 'Mahasiswa/i baru FTI Angkatan 2026', false, true),
  ('44444444-4444-4444-8444-444444440050', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'VisEdu (Vismaya Education) (COLLAB)', 'visedu', 'Vismaya Education (VisEdu) adalah program pengembangan kapasitas strategis yang dirancang melalui integrasi fungsi tiga dinas: PSDM, Adkesma, dan Eksternal berbentuk rangkaian pelatihan intensif persiapan karir industri dan studi pasca-sarjana (S2).', 'Kolaborasi Karir & Beasiswa', 'September-Oktober 2026', 'Universitas Andalas', 'Akan Datang', '', '["PSDM","VisEdu","Karir","Beasiswa","Collab"]'::jsonb, '["Akselerasi Kompetensi: Pelatihan teknis/non-teknis persiapan kompetisi.","Bridging Industry-Academic & Penyaluran data beasiswa Adkesma dan jejaring industri Eksternal."]'::jsonb, 'Pembentukan tim kerja 3 dinas, rapat koordinasi jobdesk, penyelenggaraan pelatihan & simulasi interaktif bersama pakar, serta evaluasi bersama.', 'Seluruh warga KM FTI Universitas Andalas', false, true),
  ('44444444-4444-4444-8444-444444440051', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'FTI AA (FTI Achievement Award)', 'fti-aa', 'Program penghargaan kepada mahasiswa FTI yang telah meraih prestasi, berupa pemberian sertifikat, hadiah, dan apresiasi publik melalui media sosial BEM KM FTI UNAND kepada 5 pemenang dari 5 kategori.', 'Apresiasi Prestasi', 'Pendataan: Sept 2026 | Seleksi: Okt 2026 | Pengumuman: Okt 2026 (Dies Natalis)', 'Online (via Instagram BEM KM FTI UNAND & pemberian langsung)', 'Akan Datang', '', '["PSDM","FTIAA","Award","Prestasi"]'::jsonb, '["Memberikan pengakuan resmi atas usaha dan prestasi mahasiswa FTI dalam bidang akademik, penelitian, kompetisi, dan inovasi.","Menciptakan lingkungan akademik yang kompetitif dan inspiratif."]'::jsonb, 'Pendataan prestasi mahasiswa FTI, penilaian & seleksi oleh PSDM, pemberian sertifikat & hadiah, serta pembuatan apresiasi post di Instagram.', 'Seluruh KM FTI yang memiliki prestasi, baik individu maupun tim.', false, true),
  ('44444444-4444-4444-8444-444444440052', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222208', 'BAK (Bintang Aktivis Kampus)', 'bak', 'Pemberian penghargaan kepada mahasiswa yang telah mengabdikan diri di bidang organisasi kampus melalui seleksi nama-nama calon bintang aktivis berdasarkan azas keterwakilan dari individu mahasiswa ataupun UKM.', 'Apresiasi Wisuda', 'Pada setiap periode wisuda FTI tahun 2026', 'Universitas Andalas', 'Berjalan', '', '["PSDM","BAK","Bintang Aktivis","Wisuda"]'::jsonb, '["Memberikan penghargaan kepada para wisudawan/wisudawati yang aktif di organisasi dan/atau berprestasi.","Memotivasi KM FTI untuk aktif berorganisasi dan berprestasi."]'::jsonb, 'Pendataan Bintang Aktivis Kampus FTI setiap periode wisuda dan pengunggahan BAK post pada Instagram BEM KM FTI UNAND.', 'Seluruh Wisudawan/wisudawati FTI UNAND', false, true),
  ('44444444-4444-4444-8444-444444440053', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'FOSI', 'fosi', 'FTI Open Source Initiative (FOSI) adalah sebuah gerakan kolaborasi digital di internal BEM KM FTI yang bertujuan untuk membangun berbagai sistem atau aplikasi sederhana untuk mempermudah pekerjaan setiap dinas.', 'Inovasi Software', 'Bulan Mei – November', 'Github', 'Berjalan', '', '["Ristek","FOSI","OpenSource","GitHub"]'::jsonb, '["Melalui wadah ini, seluruh pengurus BEM bisa belajar cara bekerja sama secara daring dalam satu proyek yang sama, sehingga hasil kerja tiap dinas/biro menjadi lebih rapi dan transparan."]'::jsonb, 'Sosialisasi poster FOSI, konsultasi ide proyek digital tiap dinas, eksekusi kolaborasi tim via GitHub, pembuatan file README panduan, penilaian praktisi ahli, dan awarding proyek terbaik.', 'Pengurus  BEM KM FTI', false, true),
  ('44444444-4444-4444-8444-444444440054', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'IT Development', 'it-development', 'Pengembangan dan pengelolaan website resmi BEM KM FTI sebagai pusat informasi digital yang informatif dan mudah diakses oleh mahasiswa. Website ini akan menjadi media utama dalam menyampaikan informasi kegiatan dan transparansi kinerja.', 'Pengembangan Website', 'Selama Kepengurusan', 'Portal Web BEM KM FTI', 'Berjalan', '', '["Ristek","Website","Portal","Digitalisasi"]'::jsonb, '["Meningkatkan transparansi dan publikasi kegiatan BEM KM FTI.","Mendukung digitalisasi dan meningkatkan citra profesional BEM KM FTI."]'::jsonb, 'Pengembangan web bertahap (UI/UX, frontend/backend, keamanan) dan pengelolaan isi serta performa website secara berkala.', 'Pengurus BEM & Mahasiswa', true, true),
  ('44444444-4444-4444-8444-444444440055', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'IT Competition Hub', 'it-competition-hub', 'IT Competition Hub merupakan program kerja yang berfokus pada penyampaian informasi mengenai berbagai lomba di bidang teknologi informasi kepada mahasiswa FTI (Programming, Hackathon, UI/UX, Data Science, Cyber Security, Web/Mobile App).', 'Pusat Info Lomba', 'Selama kepengurusan', 'Instagram BEM KM FTI', 'Berjalan', '', '["Ristek","Lomba","IT","Kompetisi"]'::jsonb, '["Memberikan informasi lomba IT yang cepat, akurat, dan terpercaya kepada mahasiswa FTI.","Meningkatkan minat, partisipasi, dan prestasi mahasiswa FTI dalam kompetisi IT."]'::jsonb, 'Monitoring & pencarian info lomba IT, validasi keakuratan timeline & persyaratan, serta publikasi poster di Instagram BEM KM FTI.', 'Seluruh mahasiswa Fakultas Teknologi Informasi (FTI)', false, true),
  ('44444444-4444-4444-8444-444444440056', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'HACKTHON', 'hackthon', 'Sebuah acara atau kompetisi yang melibatkan para programmer, pengembang perangkat lunak, desainer, dan individu lain yang memiliki keahlian terkait teknologi untuk bekerja sama dalam tim.', 'Kompetisi Coding', 'Menyesuaikan Dies Natalis', 'Colab dengan FIRETACH', 'Akan Datang', '', '["Ristek","Hackathon","Coding","Developer"]'::jsonb, '["Meningkatkan kemampuan peserta terutama mahasiswa FTI UNAND dalam pengembangan teknologi.","Memotivasi mahasiswa FTI UNAND untuk aktif berpartisipasi dalam pengembangan riset dan teknologi."]'::jsonb, 'Acara atau kompetisi di bidang IT untuk mengembangkan kemampuan mahasiswa.', 'KM FTI & Luar FTI Tingkat Mahasiswa', false, true),
  ('44444444-4444-4444-8444-444444440057', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Techcorner', 'techcorner', 'Techcorner hadir sebagai program kerja publikasi riset populer yang mengulas isu teknologi terkini secara kritis, informatif, dan bertanggung jawab dalam bentuk konten instagram.', 'Edukasi & Riset IT', 'Selama Kepengurusan', 'Instagram BEM KM FTI, Instagram Ristek', 'Berjalan', '', '["Ristek","Techcorner","Riset","Konten IT"]'::jsonb, '["Menyediakan sumber informasi yang relevan dan terpercaya bagi KM FTI.","Meningkatkan budaya literasi riset dan berpikir kritis terhadap perkembangan teknologi."]'::jsonb, 'Pencarian isu teknologi terkini, pengolahan riset menjadi konten ringan (infografis/video pendek), dan publikasi di Instagram BEM KM FTI.', 'Seluruh Mahasiswa FTI,  Masyarakat Umum', false, true),
  ('44444444-4444-4444-8444-444444440058', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222209', 'Codevora', 'codevora', 'Codevora adalah program kerja dari Dinas Ristek yang bertujuan untuk memberikan wadah bagi mahasiswa FTI dalam mempelajari proses pengembangan web secara langsung melalui kegiatan praktik (HTML, CSS, JavaScript).', 'Workshop Web Dev', 'Selama Kepengurusan, 4 kali pertemuan', 'Lab, Gedung Perkuliahan', 'Berjalan', '', '["Ristek","Codevora","Workshop","HTML","CSS","JS"]'::jsonb, '["Meningkatkan pemahaman dan keterampilan mahasiswa FTI dalam proses pembuatan website sederhana secara praktis.","Memberikan pengalaman langsung dalam development web dari perancangan hingga implementasi."]'::jsonb, 'Workshop Web Development, Hands-on Practice (Praktik langsung), Mini Project Website, Mentoring Session, dan Presentasi Demo Project.', 'Seluruh mahasiswa Fakultas Teknologi Informasi (FTI)', false, true),
  ('44444444-4444-4444-8444-444444440059', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'FTI Sosial Aid', 'fti-sosial-aid', 'FTI Social Aid adalah program kerja yang bertujuan meningkatkan kepedulian sosial mahasiswa FTI dalam merespons duka dan musibah, serta menjadi wadah untuk saling membantu dan berempati.', 'Aksi Kemanusiaan', 'Selama Kepengurusan | Jumat Berkah: 12 Juni, 21 Agustus, 2 Oktober 2026', 'Menyesuaikan', 'Berjalan', '', '["Sosmasling","Donasi","Jumat Berkah","Sosial"]'::jsonb, '["Meningkatkan kepedulian dan empati mahasiswa FTI melalui penggalangan serta penyaluran bantuan kepada pihak yang membutuhkan."]'::jsonb, 'Kegiatan meliputi aksi berbagi melalui Jumat Berkah, serta penggalangan dan penyaluran donasi untuk membantu pihak yang mengalami musibah.', 'KM FTI yang kemalangan dan masyarakat yang membutuhkan', false, true),
  ('44444444-4444-4444-8444-444444440060', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'RABA FTI', 'raba-fti', 'Ramadhan Berbagi Asa merupakan program sosial yang dilaksanakan pada bulan Ramadhan sebagai bentuk kepedulian mahasiswa FTI melalui penyaluran bantuan kepada masyarakat.', 'Sosial Ramadhan', 'Rabu, 11 Maret 2026', 'Simpang Lampu Merah Masjid Raya Sumbar', 'Terlaksana', '', '["Sosmasling","RABA","Ramadhan","Takjil"]'::jsonb, '["Menumbuhkan kepedulian dan semangat berbagi mahasiswa FTI di bulan Ramadhan melalui pemberian takjil kepada masyarakat."]'::jsonb, 'Kegiatan yang dilaksanakan di bulan Ramadhan melalui pembagian takjil kepada masyarakat sebagai bentuk kepedulian dan kontribusi nyata.', 'Masyarakat Umum', false, true),
  ('44444444-4444-4444-8444-444444440061', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'ON THIS DAY', 'on-this-day', 'Meningkatkan kesadaran mahasiswa terhadap isu sosial dan lingkungan melalui konten edukatif di media sosial BEM KM FTI, sehingga menumbuhkan kepedulian dan kepekaan terhadap lingkungan sekitar.', 'Awareness Media', 'Selama Kepengurusan', 'Instagram', 'Berjalan', '', '["Sosmasling","Hari Besar","Lingkungan","Edukasi"]'::jsonb, '["Meningkatkan kesadaran mahasiswa terhadap isu sosial dan lingkungan melalui penyebaran konten edukatif."]'::jsonb, 'Pembuatan konten informatif singkat mengenai hari-hari besar serta isu sosial dan lingkungan yang relevan.', 'KM FTI dan Masyarakat Umum', false, true),
  ('44444444-4444-4444-8444-444444440062', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Social Connect', 'social-connect', 'Program ini menjadi penghubung Sosmasling FTI dengan pihak internal dan eksternal untuk memperluas kerja sama serta memperkuat peran BEM dalam kontribusi sosial.', 'Jejaring Sosmas', 'Selama Kepengurusan', 'Sumatera Barat', 'Berjalan', '', '["Sosmasling","Connect","Kolaborasi","Komunitas"]'::jsonb, '["Memperluas jaringan kerja sama serta memperkuat relasi BEM KM FTI dengan pihak internal dan eksternal."]'::jsonb, 'Kegiatannya berupa kolaborasi dengan BEM KM Sosmas Fakultas di dalam maupun luar UNAND serta kunjungan ke dinas sosmas lain.', 'Lembaga, Komunitas, dan orang berpengalaman di bidang sosial', false, true),
  ('44444444-4444-4444-8444-444444440063', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Sosgreen FTI', 'sosgreen-fti', 'Program yang berfokus pada kepedulian dan aksi nyata dalam pelestarian lingkungan, dengan tujuan meningkatkan kesadaran mahasiswa dan masyarakat untuk menjaga kebersihan serta keberlanjutan lingkungan.', 'Aksi Lingkungan', '30 Mei 2026', 'Pasia Nan Tigo', 'Terlaksana', '', '["Sosmasling","Mangrove","Bersih Pantai","Lingkungan"]'::jsonb, '["Meningkatkan kepedulian dan partisipasi mahasiswa dalam menjaga serta melestarikan lingkungan."]'::jsonb, 'Bentuk aksi berupa kegiatan bersih-bersih pantai dan penanaman bibit mangrove di kawasan pantai.', 'Lingkungan Sekitar', true, true),
  ('44444444-4444-4444-8444-444444440064', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'FTI Lenca', 'fti-lenca', 'Program kerja di bidang pendidikan, khususnya teknologi, yang berfokus pada pengajaran anak SD untuk meningkatkan minat belajar, pemahaman dasar, serta membangun karakter melalui pembelajaran yang interaktif.', 'Pengabdian Pendidikan', 'Akhir Agustus s/d Awal September', 'SDN 04 Pasar Ambacang', 'Berjalan', '', '["Sosmasling","Lenca","Pendidikan","SD"]'::jsonb, '["Meningkatkan minat belajar dan pemahaman dasar teknologi pada siswa SD melalui pembelajaran interaktif."]'::jsonb, 'Kegiatan dilaksanakan selama 3 hari melalui penyampaian materi interaktif, permainan edukatif, dan praktik sederhana.', 'Anak-anak kelompok belajar atau Sekolah Dasar', false, true),
  ('44444444-4444-4444-8444-444444440065', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222210', 'Bina Desa', 'bina-desa', 'Program ini direncanakan sebagai salah satu perwujudan Tri Dharma perguruan tinggi, yaitu pengabdian kepada masyarakat. Program berfokus pada bidang IT, Pendidikan dan Pemberdayaan Masyarakat.', 'Pemberdayaan Desa', '7-8, 14-15, 21-22, 28-29 November 2026', 'Kelurahan Bukit Gado Gado', 'Akan Datang', '', '["Sosmasling","Bina Desa","Pengabdian","IT Desa"]'::jsonb, '["Mendorong kontribusi nyata mahasiswa dalam pengembangan dan pemberdayaan masyarakat desa secara berkelanjutan."]'::jsonb, 'Minggu 1: Perkenalan & materi IT ke sekolah alam | Minggu 2: Eksplorasi wisata Bukit Gado-Gado | Minggu 3: Gotong royong kebersihan | Minggu 4: Workshop & Penutupan.', 'Lembaga, Komunitas, dan orang berpengalaman di bidang sosial.', true, true)
ON CONFLICT (kabinet_id, slug) DO UPDATE SET
  dinas_id = EXCLUDED.dinas_id,
  nama = EXCLUDED.nama,
  deskripsi = EXCLUDED.deskripsi,
  kategori = EXCLUDED.kategori,
  tanggal = EXCLUDED.tanggal,
  lokasi = EXCLUDED.lokasi,
  status = EXCLUDED.status,
  tags = EXCLUDED.tags,
  objectives = EXCLUDED.objectives,
  activity_format = EXCLUDED.activity_format,
  target_audience = EXCLUDED.target_audience,
  is_featured = EXCLUDED.is_featured,
  is_published = EXCLUDED.is_published;
