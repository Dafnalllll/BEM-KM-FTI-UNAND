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
