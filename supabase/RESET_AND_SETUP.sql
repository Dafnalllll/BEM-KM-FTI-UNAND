-- ============================================================================
-- BEM KM FTI UNAND - RESET TOTAL & SETUP LENGKAP (Schema + RLS + Storage + Seed)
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

