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
