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
  subjudul_organisasi TEXT NOT NULL DEFAULT 'Fakultas Teknologi Informasi â€¢ Universitas Andalas',
  logo_url TEXT DEFAULT '',
  favicon_url TEXT DEFAULT '',
  email TEXT DEFAULT 'bemkmftiunand@gmail.com',
  telepon TEXT DEFAULT '',
  alamat TEXT DEFAULT 'Gedung Fakultas Teknologi Informasi, Kampus Universitas Andalas, Limau Manis, Padang',
  instagram_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  youtube_url TEXT DEFAULT '',
  tiktok_url TEXT DEFAULT '',
  teks_footer TEXT DEFAULT 'Â© 2026 BEM KM FTI Universitas Andalas.'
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
  'Fakultas Teknologi Informasi â€¢ Universitas Andalas',
  '/vismayakriya/BEM.webp',
  '/vismayakriya/BEM.webp',
  'bemkmftiunand@gmail.com',
  '+62 812-0000-0000',
  'Gedung Fakultas Teknologi Informasi, Kampus Universitas Andalas, Limau Manis, Padang, Sumatera Barat 25163',
  'https://www.instagram.com/bemkmftiunand?jplx=OHEyZ2NyeWxvbTRk',
  'https://www.linkedin.com/company/bem-km-fti-unand',
  'https://www.youtube.com/@bemkmftiunand',
  'https://www.tiktok.com/@bemkmftiunand',
  'Â© 2026 BEM KM FTI Universitas Andalas â€” Kabinet Vismayakriya. Seluruh hak cipta dilindungi.'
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
UPDATE public.staff SET core_group = 'gubernur', role_level = 'pimpinan', prodi = 'Teknik Komputer', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Mujahid Adlis Salam.webp' WHERE id = '33333333-3333-4333-8333-333333333301';
UPDATE public.staff SET core_group = 'wakil', role_level = 'pimpinan', prodi = 'Sistem Informasi', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Muhammad Farid Junaidi.webp' WHERE id = '33333333-3333-4333-8333-333333333302';
UPDATE public.staff SET core_group = 'sekretariat', role_level = 'pimpinan', prodi = 'Sistem Informasi', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Alya Ananta Taufik.webp' WHERE id = '33333333-3333-4333-8333-333333333303';
UPDATE public.staff SET core_group = 'keuangan', role_level = 'pimpinan', prodi = 'Sistem Informasi', foto_url = '/vismayakriya/dinasvismayakriya/press release/Inti_Ashyra Prasiwi.webp' WHERE id = '33333333-3333-4333-8333-333333333304';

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

-- E. Seed Lengkap Pimpinan & Fungsionaris/Staf 10 Dinas/Biro
INSERT INTO public.staff (id, kabinet_id, dinas_id, nama, jabatan, jurusan, prodi, angkatan, foto_url, is_kabinet_inti, role_level, urutan, is_published)
VALUES
  -- 1. AUDKES
  ('33333333-3333-4333-8333-333333330101','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Equilibrilio Adilia','Kepala Biro Audkes','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Equilibrilio Adilia.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330102','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Monica Cania','Sekretaris Biro Audkes','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Monica Cania.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330103','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Naira Ramadhani Halil','Bendahara Biro Audkes','Informatika','Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Naira Ramadhani Halil.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330104','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Muhammad Rafi Saddiq','Staf Biro Audkes','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Muhammad Rafi Saddiq.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330105','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Aliyah Zahratul Salsa Dira','Staf Biro Audkes','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Aliyah Zahratul Salsa Dira.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330106','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Habbiel Zidanu Arsa','Staf Biro Audkes','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Habbiel Zidanu Arsa.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330107','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Shofiya Naura Jannah','Staf Biro Audkes','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Shofiya Naura Jannah.webp',false,'fungsionaris',7,true),
  ('33333333-3333-4333-8333-333333330108','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222201','Rifdah Adela Putri','Staf Biro Audkes','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Rifdah Adela Putri.webp',false,'fungsionaris',8,true),

  -- 2. KSO
  ('33333333-3333-4333-8333-333333330201','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Muhammad Farrel Giovanni','Kepala Biro KSO','Informatika','Informatika','2023','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Muhammad Farrel Giovanni.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330202','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Adila Bintang','Sekretaris Biro KSO','Informatika','Informatika','2024','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Adila Bintang.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330203','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Aisyah Desti Mitalianti','Bendahara KSO','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Aisyah Desti Mitalianti.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330204','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Alexandra Beatrice Sjamsuardi','Staf KSO','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Alexandra Beatrice S..webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330205','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Endy Pardilian','Staf KSO','Informatika','Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Endy Pardilian.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330206','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Filzi Jelila Inda Robbani','Staf KSO','Informatika','Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Filzi Jelila Inda Robbani.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330207','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Fazwa Nisabila','Staf KSO','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Fazwa Nisabila.webp',false,'fungsionaris',7,true),
  ('33333333-3333-4333-8333-333333330208','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222202','Haziq Raihandira','Staf KSO','Teknik Komputer','Teknik Komputer','2025','/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Haziq Raihandira.webp',false,'fungsionaris',8,true),

  -- 3. ADKESMA
  ('33333333-3333-4333-8333-333333330301','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Ahmad Faiz Batubara','Kepala Dinas Adkesma','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Ahmad Faiz Batubara.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330302','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Khalisah Iori Syakirah','Sekretaris Dinas Adkesma','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Khalisah Iori Syakira.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330303','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Syakira Naura Jannah','Bendahara Adkesma','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Syakira Naura Jannah.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330304','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Hana Rahmadini','Staf Adkesma','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Hana Rahmadini.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330305','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Dwi Sonnia Rahmadani','Staf Adkesma','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Dwi Sonnia Rahmadani.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330306','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Zahra Nurmaya','Staf Adkesma','Teknik Komputer','Teknik Komputer','2025','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Zahra Nurmaya.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330307','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Muhamad Fajri Aulia','Staf Adkesma','Informatika','Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_M.Fajri Aulia.webp',false,'fungsionaris',7,true),
  ('33333333-3333-4333-8333-333333330308','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222203','Abdul Jabbar','Staf Adkesma','Informatika','Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Abdul Jabbar.webp',false,'fungsionaris',8,true),

  -- 4. EKSTERNAL
  ('33333333-3333-4333-8333-333333330401','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222204','Muhammad Farid Al Hafizh','Kepala Dinas Eksternal','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Muhammad Farid Al Hafizh.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330402','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222204','Aisyah Widia Wati. H','Sekretaris Dinas Eksternal','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Aisyah Widia Wati.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330403','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222204','Zaskya Marvira','Bendahara Eksternal','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Zaskya Marvira.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330404','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222204','Muhammad Zaky Ilham','Staf Eksternal','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Muhammad Zaky Ilham.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330405','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222204','Keysa Ashilah Riyanto','Staf Eksternal','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Keysa Ashilah Riyanti.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330406','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222204','Weldia Novianda','Staf Eksternal','Teknik Informatika','Teknik Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Weldia Novianda.webp',false,'fungsionaris',6,true),

  -- 5. INTERNAL
  ('33333333-3333-4333-8333-333333330501','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Ferdian Rahman','Kepala Dinas Internal','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Ferdian Rahman.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330502','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Adinda Queen Salsabilla','Sekretaris Dinas Internal','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Adinda Queen Salsabilla.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330503','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Siti Kayla Reyhana','Staf Internal','Teknik Komputer','Teknik Komputer','2025','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Siti Kayla Reyhana.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330504','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Ramadhani Amelia Putri','Staf Internal','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Ramadhani Amelia Putri.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330505','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Sasya Zamora','Staf Internal','Informatika','Informatika','2024','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Sasya Zamora.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330506','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Muhammad Yusuf','Staf Internal','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Muhammad Yusuf.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330507','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222205','Muhammad Arief Nasril','Staf Internal','Teknik Komputer','Teknik Komputer','2025','/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Muhammad Arief Nasril.webp',false,'fungsionaris',7,true),

  -- 6. KASTRAT
  ('33333333-3333-4333-8333-333333330601','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Bayu Mutawakkil','Kepala Dinas Kastrat','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Bayu Mutawakkil.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330602','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Rajel Novita','Sekretaris Dinas Kastrat','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Rajel Novita.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330603','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Nadya Ulya Ramdhani','Bendahara Kastrat','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Nadya Ulya Ramdhani.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330604','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Muhammad Teguh Al Ihsan','Staf Kastrat','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Muhammad Teguh Al Ihsan.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330605','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Adam Maulana','Staf Kastrat','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Adam Maulana.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330606','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Muhammad Nafil Makarim','Staf Kastrat','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Muhammad Nafil Makarim.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330607','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222206','Luthfi Khairan Fauzan','Staf Kastrat','Teknik Informatika','Teknik Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Luthfi Khairan Fauzan.webp',false,'fungsionaris',7,true),

  -- 7. MEDINKRAF
  ('33333333-3333-4333-8333-333333330701','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Muhammad Ikhsan Pratama','Kepala Dinas Medinkraf','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Muhammad Ikhsan Pratama.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330702','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Fazira Naysa','Sekretaris Dinas Medinkraf','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Fazira Naysa.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330703','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Najma Hayett De Vitra','Bendahara Medinkraf','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Najma Hayett De Vitra.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330704','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Adhitya Naufal','Staf Medinkraf','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Adhitya Naufal.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330705','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Raditya Hafis Abyanka','Staf Medinkraf','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Raditya Hafis Abyanka.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330706','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Nazwa Mutiara Sabila','Staf Medinkraf','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Nazwa Mutiara Sabila.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330707','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222207','Neza Kurnia Lahimi','Staf Medinkraf','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Neza Kurnia Lahimi.webp',false,'fungsionaris',7,true),

  -- 8. PSDM
  ('33333333-3333-4333-8333-333333330801','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Zaki Alfurqani','Kepala Dinas PSDM','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Zaki Alfurqani.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330802','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Adinda Najwa Otvatiani','Sekretaris Dinas PSDM','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Adinda Najwa Otvatiani.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330803','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Farrah Aulia','Bendahara PSDM','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Farrah Aulia.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330804','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Lathifa Zahra','Staf PSDM','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Lathifa Zahra.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330805','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Nabila Syahrani','Staf PSDM','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Nabila Syahrani.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330806','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Rembrand Sardi','Staf PSDM','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Rembrand Sardi.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330807','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Anatasya Noveralda','Staf PSDM','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Anatasya Noveralda.webp',false,'fungsionaris',7,true),
  ('33333333-3333-4333-8333-333333330808','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222208','Ghinada Fathanawafa Algma','Staf PSDM','Informatika','Informatika','2025','/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Ghinada Fathanawafa Algma.webp',false,'fungsionaris',8,true),

  -- 9. RISTEK
  ('33333333-3333-4333-8333-333333330901','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Arib Jilham','Kepala Dinas Ristek','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Arib Jilham.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333330902','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Ayesah Lutfiah Maharani','Sekretaris Dinas Ristek','Sistem Informasi','Sistem Informasi','2024','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Ayesah Lutfiah Maharani.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333330903','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Dwimirza Intania Arsy','Bendahara Ristek','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Dwimirza Intania Arsy.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333330904','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Raffael Syahadat Fahlevi','Staf Ristek','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Raffael Syahadat Fahlevi.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333330905','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Bintang Veraldi Nibraceae','Staf Ristek','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Bintang Veraldi Nibraceae.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333330906','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Salsabiil Aqiilah','Staf Ristek','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Salsabiil Aqiilah.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333330907','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222209','Davina Noerfazhira','Staf Ristek','Teknik Komputer','Teknik Komputer','2025','/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Davina Noerfazhira.webp',false,'fungsionaris',7,true),

  -- 10. SOSMASLING
  ('33333333-3333-4333-8333-333333331001','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Faiz Anargya','Kepala Dinas Sosmasling','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Faiz Anargya.webp',false,'pimpinan',1,true),
  ('33333333-3333-4333-8333-333333331002','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Zhafira Fatihah Oswiputri','Sekretaris Dinas Sosmasling','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Zhafira Fatihah Oswiputri.webp',false,'pimpinan',2,true),
  ('33333333-3333-4333-8333-333333331003','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Alisha Zhahira Zulfis','Bendahara Sosmasling','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Alisha Zhahira Zulfis.webp',false,'fungsionaris',3,true),
  ('33333333-3333-4333-8333-333333331004','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Kevin Andhika','Staf Sosmasling','Teknik Komputer','Teknik Komputer','2024','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Kevin Andhika.webp',false,'fungsionaris',4,true),
  ('33333333-3333-4333-8333-333333331005','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Yollin Irawan','Staf Sosmasling','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Yollin Irawan.webp',false,'fungsionaris',5,true),
  ('33333333-3333-4333-8333-333333331006','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Nadine Latisha Elanda','Staf Sosmasling','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Nadine Latisha Elanda.webp',false,'fungsionaris',6,true),
  ('33333333-3333-4333-8333-333333331007','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','Ultan Pradipa Al Fitra','Staf Sosmasling','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Ultan Pradipa Al Fitra.webp',false,'fungsionaris',7,true),
  ('33333333-3333-4333-8333-333333331008','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222210','M. Ghaza Pratama','Staf Sosmasling','Sistem Informasi','Sistem Informasi','2025','/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_M. Ghaza Pratama.webp',false,'fungsionaris',8,true)
ON CONFLICT (id) DO NOTHING;

-- F. Perbarui cover banner EKTERNAL & KSO di dinas_biro
UPDATE public.dinas_biro SET banner_url = '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Realese EKTERNAL.webp' WHERE id = '22222222-2222-4222-8222-222222222204';
UPDATE public.dinas_biro SET banner_url = '/vismayakriya/dinasvismayakriya/Foto bersama Press Release/FotoPress Release KSO.webp' WHERE id = '22222222-2222-4222-8222-222222222202';

