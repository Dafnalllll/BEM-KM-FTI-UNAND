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
