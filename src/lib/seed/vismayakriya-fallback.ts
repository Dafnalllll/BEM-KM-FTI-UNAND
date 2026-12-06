import { DEFAULT_SECTIONS_CONFIG, DEFAULT_THEME, type CabinetTheme } from "@/lib/theme/types";

export interface PublicKabinet {
  id: string;
  nama: string;
  slug: string;
  periode: string;
  tagline: string;
  deskripsi: string;
  visi: string;
  misi: { title: string; desc: string }[];
  filosofi_nama: string;
  filosofi_detail: { element: string; meaning: string }[];
  logo_url: string;
  hero_image_url: string;
  struktur_image_url: string;
  status: "Draft" | "Aktif" | "Arsip";
  stats: { number: number; label: string; suffix: string }[];
}

export interface PublicSiteSettings {
  nama_organisasi: string;
  subjudul_organisasi: string;
  logo_url: string;
  favicon_url: string;
  email: string;
  telepon: string;
  alamat: string;
  instagram_url: string;
  linkedin_url: string;
  youtube_url: string;
  tiktok_url: string;
  teks_footer: string;
}

export interface PublicMenuItem {
  id: string;
  label: string;
  href: string;
  parent_id: string | null;
  urutan: number;
  is_visible: boolean;
}

export interface PublicDinas {
  id: string;
  slug: string;
  nama: string;
  nama_singkat: string;
  jenis: "Dinas" | "Biro";
  subjudul: string;
  deskripsi: string;
  visi: string;
  misi: string[];
  ikon_url: string;
  banner_url: string;
  cover_caption?: string;
  cover_periode?: string;
  ketua_nama: string;
  wakil_nama: string;
  urutan: number;
  is_published: boolean;
}

export interface PublicDinasPhoto {
  id: string;
  dinas_id: string;
  image_url: string;
  caption: string;
  periode_label: string;
  urutan: number;
}

export interface PublicStaff {
  id: string;
  dinas_id: string | null;
  nama: string;
  jabatan: string;
  jurusan: string;
  prodi?: string;
  angkatan: string;
  foto_url: string;
  instagram_url: string;
  linkedin_url: string;
  is_kabinet_inti: boolean;
  core_group?: string;
  role_level?: "pimpinan" | "fungsionaris";
  urutan: number;
  is_published: boolean;
}

export interface PublicProgram {
  id: string;
  dinas_id: string | null;
  dinas_nama: string;
  dinas_slug: string;
  nama: string;
  slug: string;
  kategori?: string;
  deskripsi: string;
  tanggal: string;
  lokasi: string;
  status: "Akan Datang" | "Berjalan" | "Terlaksana";
  dokumentasi_url: string;
  tags?: string[];
  objectives?: string[];
  activity_format?: string;
  target_audience?: string;
  is_featured: boolean;
  is_published: boolean;
}

export interface PublicGalleryAlbum {
  id: string;
  dinas_id: string | null;
  judul: string;
  slug: string;
  kategori?: string;
  deskripsi: string;
  cover_url: string;
  tanggal: string;
  is_published: boolean;
  photos: {
    id: string;
    image_url: string;
    caption: string;
    urutan: number;
  }[];
}

export interface PublicOrganisasi {
  id: string;
  slug: string;
  tipe: "Himpunan" | "UKM";
  nama: string;
  nama_lengkap: string;
  departemen: string;
  deskripsi: string;
  logo_url: string;
  visi: string;
  misi: string[];
  instagram_url: string;
  linkedin_url: string;
  sort_order: number;
  is_published: boolean;
}

export interface PublicFilosofi {
  id: string;
  judul: string;
  isi: string;
  sort_order: number;
}

export interface PublicEvent {
  id: string;
  kabinet_id: string;
  judul: string;
  deskripsi: string;
  mulai: string;
  selesai: string;
  lokasi: string;
  kategori: "Akademik" | "Kegiatan BEM" | "Himpunan/UKM" | "Libur" | "Lainnya";
  dinas_id: string | null;
  dinas_nama?: string;
  link: string;
  visibility: "Publik";
  status: "Published";
}

export const VISMAYAKRIYA_KABINET_ID = "11111111-1111-4111-8111-111111111111";

export const FALLBACK_KABINET: PublicKabinet = {
  id: VISMAYAKRIYA_KABINET_ID,
  nama: "Kabinet Vismayakriya",
  slug: "vismayakriya",
  periode: "2025/2026",
  tagline: "Rumah Pergerakan yang Adaptif, Kolaboratif, dan Bereksistensi",
  deskripsi:
    "Badan Eksekutif Mahasiswa Keluarga Mahasiswa Fakultas Teknologi Informasi Universitas Andalas (BEM KM FTI UNAND) adalah lembaga eksekutif tertinggi di tingkat fakultas yang menjadi episentrum kolaborasi, pergerakan, dan pelayanan mahasiswa FTI.",
  visi: "Mewujudkan BEM KM FTI sebagai rumah pergerakan yang adaptif, kolaboratif, dan bereksistensi.",
  misi: [
    {
      title: "Pengawalan Aspirasi Mahasiswa",
      desc: "Berperan aktif dalam mengawal isu, memperjuangkan aspirasi, serta menghadirkan gerakan yang kritis dan solutif bagi mahasiswa.",
    },
    {
      title: "Sinergi dan Kolaborasi",
      desc: "Berkolaborasi dengan himpunan, UKM, dan elemen internal maupun eksternal dalam membangun gerakan yang solid, progresif, dan berdampak.",
    },
    {
      title: "Karya dan Prestasi",
      desc: "Bereksistensi melalui karya, prestasi, dan program strategis yang mengharumkan nama FTI serta memperluas pengaruhnya di tingkat kampus maupun masyarakat luas.",
    },
  ],
  filosofi_nama:
    "Kabinet Vismaya Kriya berasal dari bahasa Sanskerta, yaitu Vismaya yang berarti menakjubkan dan Kriya yang berarti tindakan. Nama ini mencerminkan semangat untuk menghadirkan tindakan nyata yang luar biasa dan memberikan dampak positif bagi seluruh civitas akademika.",
  filosofi_detail: [
    {
      element: "Bentuk Api",
      meaning:
        "Api melambangkan semangat, energi, dan tekad Kabinet Vismayakriya yang terus menyala sebagai simbol transformasi dan perubahan positif.",
    },
    {
      element: "4 Lapisan Api",
      meaning:
        "Empat lapis api melambangkan Visi, Inovasi, Kolaborasi, dan Eksekusi sebagai tahapan gerakan dalam mewujudkan perubahan yang progresif.",
    },
    {
      element: "5 Bintang (Spark)",
      meaning:
        "Lima bintang melambangkan tiga jurusan dan dua UKMF sebagai elemen utama FTI untuk merangkul seluruh elemen dalam gerakan yang kolaboratif.",
    },
    {
      element: "Warna Biru",
      meaning:
        "Melambangkan kepercayaan, profesionalisme, intelektualitas, kepemimpinan, serta identitas teknologi dan inovasi FTI.",
    },
  ],
  logo_url: "/vismayakriya/kabinet/vismayakriya.webp",
  hero_image_url:
    "/vismayakriya/dinasvismayakriya/kegiatan/foto-bersama.webp",
  struktur_image_url: "",
  status: "Aktif",
  stats: [
    { number: 8, label: "DINAS", suffix: "" },
    { number: 2, label: "BIRO", suffix: "" },
    { number: 65, label: "PROGRAM KERJA", suffix: "+" },
    { number: 77, label: "PENGURUS & STAF", suffix: "+" },
  ],
};

export const FALLBACK_THEME: CabinetTheme = {
  ...DEFAULT_THEME,
  sections_config: DEFAULT_SECTIONS_CONFIG,
};

export const FALLBACK_SITE_SETTINGS: PublicSiteSettings = {
  nama_organisasi: "BEM KM FTI UNAND",
  subjudul_organisasi: "Fakultas Teknologi Informasi • Universitas Andalas",
  logo_url: "/vismayakriya/BEM.webp",
  favicon_url: "/vismayakriya/BEM.webp",
  email: "bemkmftiunand@gmail.com",
  telepon: "+62 812-0000-0000",
  alamat:
    "Gedung Fakultas Teknologi Informasi, Kampus Universitas Andalas, Limau Manis, Padang, Sumatera Barat 25163",
  instagram_url:
    "https://www.instagram.com/bemkmftiunand?jplx=OHEyZ2NyeWxvbTRk",
  linkedin_url: "https://www.linkedin.com/company/bem-km-fti-unand",
  youtube_url: "https://www.youtube.com/@bemkmftiunand",
  tiktok_url: "https://www.tiktok.com/@bemkmftiunand",
  teks_footer:
    "© 2026 BEM KM FTI Universitas Andalas — Kabinet Vismayakriya. Seluruh hak cipta dilindungi.",
};

export const FALLBACK_MENU_ITEMS: PublicMenuItem[] = [
  { id: "m1", label: "Beranda", href: "/", parent_id: null, urutan: 1, is_visible: true },
  { id: "m2", label: "Tentang", href: "/tentang", parent_id: null, urutan: 2, is_visible: true },
  { id: "m3", label: "Dinas & Biro", href: "/dinas", parent_id: null, urutan: 3, is_visible: true },
  { id: "m4", label: "Program Kerja", href: "/program-kerja", parent_id: null, urutan: 4, is_visible: true },
  { id: "m5", label: "Layanan Kami", href: "/layanan", parent_id: null, urutan: 5, is_visible: true },
  { id: "m5a", label: "Kalender FTI", href: "/layanan/kalender", parent_id: "m5", urutan: 1, is_visible: true },
  { id: "m5b", label: "Sampaikan Aspirasi", href: "/layanan/aspirasi", parent_id: "m5", urutan: 2, is_visible: true },
  { id: "m6", label: "Galeri", href: "/galeri", parent_id: null, urutan: 6, is_visible: true },
];

export const FALLBACK_DINAS: PublicDinas[] = [
  {
    "id": "d-audkes",
    "slug": "audkes",
    "nama": "Audit & Kesekretariatan",
    "nama_singkat": "Audkes",
    "jenis": "Biro",
    "subjudul": "Mengelola tata kelola administrasi surat-menyurat, pengarsipan digital kabinet, dan audit internal demi transparansi.",
    "deskripsi": "Biro Audit Internal dan Kestari berperan dalam menjaga ketertiban, administrasi, dan keberlangsungan internal BEM KM FTI UNAND. Kestari mengelola administrasi, arsip, inventaris, serta sekretariat, sementara Audit Internal memantau dan mengevaluasi kinerja pengurus dan program kerja. Keduanya bersinergi menciptakan organisasi yang tertib, transparan, efisien, dan harmonis.",
    "visi": "Menjadi biro yang profesional, transparan, dan akuntabel dalam pengelolaan administrasi serta pengawasan internal, guna mendukung kinerja organisasi BEM KM FTI yang efektif, tertib, dan berintegritas.",
    "misi": [
      "Membangun lingkungan organisasi yang solid dan harmonis.",
      "Menjalankan monitoring dan evaluasi secara konsisten.",
      "Menghadirkan program inovatif yang mendorong partisipasi pengurus.",
      "Menanamkan nilai kebersamaan, kepedulian, dan sinergi.",
      "Membangun komunikasi yang terbuka dan konstruktif.",
      "Memastikan setiap pengurus memahami peran dan tanggung jawabnya."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Audkes.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release AUDKES.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Audkes",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Equilibrilio Adilia",
    "wakil_nama": "Monica Cania",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "d-kso",
    "slug": "kso",
    "nama": "Kesenian & Olahraga",
    "nama_singkat": "KSO",
    "jenis": "Biro",
    "subjudul": "Mendukung pengembangan minat dan bakat mahasiswa melalui kolaborasi di bidang seni dan olahraga, serta membangun lingkungan yang aktif, kreatif, sehat, dan sportif.",
    "deskripsi": "Biro dalam BEM KM FTI UNAND yang berperan dalam mendukung dan berkolaborasi dengan UKM yang bergerak di bidang seni dan olahraga. KSO berfokus pada pengembangan minat dan bakat mahasiswa melalui berbagai kegiatan kesenian seperti tari serta kegiatan olahraga seperti futsal dan basket. KSO diharapkan mampu menciptakan lingkungan yang aktif, kreatif, sehat, serta mempererat kebersamaan dan sportivitas di lingkungan BEM KM FTI UNAND",
    "visi": "Mewujudkan lingkungan yang aktif, kreatif, sehat, dan kolaboratif melalui pengembangan minat dan bakat di bidang kesenian dan olahraga dalam BEM KM FTI UNAND.",
    "misi": [
      "Menyediakan wadah bagi anggota untuk mengembangkan minat dan bakat di bidang kesenian dan olahraga.",
      "Menyelenggarakan kegiatan yang dapat meningkatkan kebersamaan dan solidaritas antar anggota.",
      "Mengadakan program kerja yang inovatif, kreatif, dan bermanfaat bagi seluruh anggota BEM KM FTI.",
      "Menanamkan nilai sportivitas, disiplin, dan kerjasama dalam setiap kegiatan.",
      "Mendorong partisipasi aktif anggota dalam setiap kegiatan kesenian dan olahraga."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/kso.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/FotoPress Release KSO.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf KSO",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Muhammad Farrel Giovanni",
    "wakil_nama": "Adila Bintang",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "d-adkesma",
    "slug": "adkesma",
    "nama": "Advokasi & Kesejahteraan Mahasiswa",
    "nama_singkat": "Adkesma",
    "jenis": "Dinas",
    "subjudul": "Garda terdepan dalam mengawal aspirasi, beasiswa, isu UKT, fasilitas kampus, dan kesehatan mental mahasiswa.",
    "deskripsi": "Dinas Adkesma merupakan Dinas yang berfokus menampung serta membantu KM FTI yang terkendala perkuliahan. Dinas Adkesma menjadi wadah untuk KM FTI yang mengalami kesulitan yang akan di audisikan ke  pihak pimpinan fakultas.",
    "visi": "Mewujudkan profesionalitas dalam melayani dan menjadikan dinas yang aktif, totalitas serta advokatif dan edukatif dengan dedikasi sepenuh hati dalam mewujudkan keadilan dan kesejahteraan Mahasiswa Fakultas Teknologi Informasi.",
    "misi": [
      "Aktif menangani permasalahan mahasiswa FTI.",
      "Memberikan pelayanan secara profesional dan totalitas.",
      "Menyampaikan informasi dan kebijakan secara informatif.",
      "Menampung dan memperjuangkan aspirasi mahasiswa.",
      "Membangun hubungan baik dengan pimpinan fakultas untuk mendukung advokasi."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Adkesma.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release ADKESMA.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Adkesma",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Ahmad Faiz Batubara",
    "wakil_nama": "Khalisah Iori Syakirah",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "d-eksternal",
    "slug": "eksternal",
    "nama": "Hubungan Eksternal",
    "nama_singkat": "Eksternal",
    "jenis": "Dinas",
    "subjudul": "Membangun jejaring kolaborasi lintas kampus, alumni, industri teknologi, dan masyarakat luas.",
    "deskripsi": "Dinas Eksternal merupakan salah satu bagian dalam struktur Kabinet Vismayakriya BEM KM FTI UNAND. Dinas ini dibentuk dengan tujuan untuk memperkuat eksistensi FTI sekaligus menjalin dan mengembangkan relasi dengan berbagai pihak di luar, seperti fakultas lain di UNAND, BEM KM UNAND, hingga pihak eksternal kampus. Dalam pelaksanaannya, Dinas Eksternal terdiri dari 8 orang anggota yang dipimpin oleh seorang kepala dinas.",
    "visi": "Menjadikan Dinas Eksternal sebagai pintu kolaborasi FTI yang aktif mencari peluang, menjaga relasi, dan membawa manfaat yang nyata bagi KM FTI.",
    "misi": [
      "Menjaga hubungan dan komunikasi dengan pihak eksternal.",
      "Membuka kolaborasi yang relevan dan bermanfaat bagi KM FTI.",
      "Memperkuat citra positif FTI melalui kegiatan eksternal.",
      "Menjadi jembatan komunikasi antara pihak eksternal dan internal."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Eksternal.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Realese EKTERNAL.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Eksternal",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Muhammad Farid Al Hafizh ",
    "wakil_nama": "Aisyah Widia Wati. H",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "d-internal",
    "slug": "internal",
    "nama": "Hubungan Internal",
    "nama_singkat": "Internal",
    "jenis": "Dinas",
    "subjudul": "Perekat keharmonisan, konsolidasi, dan sinergi bersama Himpunan dan UKM di lingkungan FTI.",
    "deskripsi": "Dinas Internal berperan menjaga keharmonisan dan solidaritas KM FTI melalui komunikasi, koordinasi, serta kegiatan yang mempererat hubungan antar mahasiswa, himpunan, dan UKMF. Dinas ini mendorong terciptanya lingkungan yang terbuka, kolaboratif, dan saling mendukung.",
    "visi": "Mewujudkan Dinas Internal yang mampu menyatukan langkah dan menjaga keterhubungan yang kuat di internal Keluarga Mahasiswa FTI, sehingga kehidupan KM FTI berjalan harmonis dan kolaboratif.",
    "misi": [
      "Membangun komunikasi internal yang efektif.",
      "Memperkuat solidaritas dan kekeluargaan KM FTI.",
      "Menciptakan lingkungan yang terbuka, suportif, dan harmonis."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Internal.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release INTERNAL.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Internal",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Ferdian Rahman",
    "wakil_nama": "Adinda Queen Salsabilla",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "d-kastrat",
    "slug": "kastrat",
    "nama": "Kajian & Aksi Strategis",
    "nama_singkat": "Kastrat",
    "jenis": "Dinas",
    "subjudul": "Pusat analisis intelektual, telaah kebijakan publik, advokasi kesetaraan, dan pergerakan kritis mahasiswa.",
    "deskripsi": "Dinas Kastrat berperan sebagai pusat kajian dan penggerak advokasi melalui riset berbasis data, analisis kritis, serta strategi aksi yang responsif terhadap isu teknologi dan sosial. Dinas ini mendorong literasi, diskusi, dan kepedulian mahasiswa serta mengawal aspirasi di tingkat kampus hingga nasional.",
    "visi": "Menjadi lokomotif pergerakan mahasiswa yang kritis, berbasis data dan riset, progresif, serta humanis.",
    "misi": [
      "Menghasilkan kajian berbasis data dan objektif.",
      "Mengembangkan advokasi dan gerakan digital.",
      "Responsif terhadap isu teknologi dan sosial.",
      "Membangun ruang diskusi dan sinergi intelektual.",
      "Mengawal aspirasi mahasiswa secara strategis."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Kastrat.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release KASTRAT.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Kastrat",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Bayu Mutawakkil",
    "wakil_nama": "Rajel Novita",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "d-medinkraf",
    "slug": "medinkraf",
    "nama": "Media, Informasi, & Kreatif",
    "nama_singkat": "Medinkraf",
    "jenis": "Dinas",
    "subjudul": "Etalase visual, arsitek konten kreatif, videografi, dan manajemen saluran informasi digital kabinet.",
    "deskripsi": "Dinas Media Informasi Kreatif merupakan salah satu unit kerja dinas dalam struktur BEM KM FTI UNAND yang bertugas mengelola seluruh aspek komunikasi visual dan digital serta menyediakan platform untuk publikasi informasi seputar kegiatan BEM KM FTI Universitas Andalas, kepada seluruh civitas akademika di dalam dan diluar lingkungan Fakultas Teknologi Informasi.",
    "visi": "Menjadi dinas yang proaktif dan inovatif dalam pengelolaan konten multimedia, serta menjadi pusat informasi terpercaya bagi masyarakat dan seluruh civitas akademika Fakultas Teknologi Informasi Universitas Andalas.",
    "misi": [
      "Menyediakan informasi yang akurat dan terkini.",
      "Membangun citra positif BEM KM FTI.",
      "Menghadirkan konten kreatif dan inspiratif.",
      "Membangun sinergi dan kolaborasi dalam publikasi informasi.",
      "Menampung aspirasi dan kritik mahasiswa.",
      "Mengembangkan minat dan bakat mahasiswa di bidang media kreatif."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Medinkraf.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release MEDINKRAF.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Medinkraf",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Muhammad Ikhsan Pratama",
    "wakil_nama": "Fazira Naysa",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "d-psdm",
    "slug": "psdm",
    "nama": "Pengembangan Sumber Daya Mahasiswa",
    "nama_singkat": "PSDM",
    "jenis": "Dinas",
    "subjudul": "Kawah candradimuka penempaan karakter, kepemimpinan, dan kaderisasi penerus estafet pergerakan.",
    "deskripsi": "Dinas PSDM berperan dalam mengembangkan potensi mahasiswa melalui program pembinaan, pengembangan hardskill, softskill, dan kepemimpinan. PSDM mendorong mahasiswa untuk aktif, berprestasi, adaptif, serta membangun kebersamaan di lingkungan KM FTI.",
    "visi": "Mewujudkan BEM KM FTI UNAND sebagai pusat pembentukan pribadi yang bertaqwa, berprestasi, mampu bekerja sama, dan inspiratif melalui upaya dalam meningkatkan potensi dan karakter mahasiswa sejati dalam organisasi demi mewujudkan Tridharma Perguruan Tinggi.",
    "misi": [
      "Meningkatkan keaktifan mahasiswa dalam kegiatan dan organisasi.",
      "Memfasilitasi pengembangan potensi dan kompetensi mahasiswa.",
      "Mengembangkan kepemimpinan yang kolaboratif dan inspiratif.",
      "Membangun kedekatan, kebersamaan, dan komunikasi dengan KM FTI."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Psdm.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release PSDM.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf PSDM",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Zaki Alfurqani",
    "wakil_nama": "Adinda Najwa Otvatiani",
    "urutan": 8,
    "is_published": true
  },
  {
    "id": "d-ristek",
    "slug": "ristek",
    "nama": "Riset & Teknologi",
    "nama_singkat": "Ristek",
    "jenis": "Dinas",
    "subjudul": "Katalisator riset inovatif, kompetisi IT, podcast teknologi, dan repositori karya ilmiah civitas akademika.",
    "deskripsi": "Dinas Ristek berperan mendorong budaya riset dan inovasi teknologi di FTI UNAND melalui kajian berbasis data, pengembangan pengetahuan, serta pemanfaatan teknologi untuk mendukung kemajuan akademik dan organisasi.",
    "visi": "Menjadikan Dinas Riset dan Teknologi BEM KM FTI UNAND sebagai pusat pengembangan riset dan kajian teknologi yang kritis, inovatif, dan berkelanjutan guna mendukung budaya akademik serta kemajuan intelektual KM FTI UNAND.",
    "misi": [
      "Mengembangkan budaya riset dan berpikir ilmiah.",
      "Menghasilkan kajian dan publikasi teknologi yang relevan.",
      "Mendorong pemanfaatan teknologi untuk akademik dan organisasi.",
      "Mengelola data, pengetahuan, dan arsip riset secara terstruktur.",
      "Meningkatkan kapasitas riset dan penulisan ilmiah anggota."
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Ristek.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release RISTEK.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Ristek",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Arib Jilham",
    "wakil_nama": "Ayesah Lutfiah Maharani",
    "urutan": 9,
    "is_published": true
  },
  {
    "id": "d-sosmasling",
    "slug": "sosmasling",
    "nama": "Sosial Masyarakat & Lingkungan Hidup",
    "nama_singkat": "Sosmasling",
    "jenis": "Dinas",
    "subjudul": "Saluran dedikasi sosial, digitalisasi desa binaan, aksi tanggap kebencanaan, dan pelestarian lingkungan hidup.",
    "deskripsi": "Dinas Sosmasling berfokus pada pengabdian masyarakat serta kepedulian terhadap isu sosial dan lingkungan. Melalui program sosial, edukatif, dan berkelanjutan, Sosmasling mendorong empati, solidaritas, dan kepedulian mahasiswa melalui aksi nyata dan kolaborasi dengan berbagai pihak.",
    "visi": "Mewujudkan Dinas Sosial dan Masyarakat Lingkungan sebagai wadah yang aktif, peduli, dan responsif dalam meningkatkan kontribusi mahasiswa FTI terhadap isu sosial dan lingkungan.",
    "misi": [
      "Menyelenggarakan program kerja yang berfokus pada kepedulian sosial dan pelestarian lingkungan.",
      "Menumbuhkan empati, solidaritas, dan kepekaan sosial mahasiswa FTI.",
      "Membangun dan memperluas kerja sama dengan pihak internal maupun eksternal.",
      "Mengedukasi mahasiswa terkait isu sosial dan lingkungan secara berkelanjutan"
    ],
    "ikon_url": "/vismayakriya/dinasvismayakriya/logo/Sosmasling.png",
    "banner_url": "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release SOSMASLING.webp",
    "cover_caption": "Foto Press Release Bersama Pengurus & Staf Sosmasling",
    "cover_periode": "Periode 2026",
    "ketua_nama": "Faiz Anargya",
    "wakil_nama": "Zhafira Fatihah Oswiputri",
    "urutan": 10,
    "is_published": true
  }
];

export const FALLBACK_STAFF: PublicStaff[] = [
  {
    "id": "s-gov",
    "dinas_id": null,
    "nama": "Mujahid Adlis Salam",
    "jabatan": "Gubernur BEM KM FTI",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2023",
    "foto_url": "/vismayakriya/dinasvismayakriya/press release/Inti_Mujahid Adlis Salam.webp",
    "instagram_url": "https://instagram.com/rayhanfitrah",
    "linkedin_url": "https://linkedin.com/in/rayhanfitrah",
    "is_kabinet_inti": true,
    "core_group": "gubernur",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-wagub",
    "dinas_id": null,
    "nama": "Muhammad Farid Junaidi",
    "jabatan": "Wakil Gubernur BEM KM FTI",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2023",
    "foto_url": "/vismayakriya/dinasvismayakriya/press release/Inti_Muhammad Farid Junaidi.webp",
    "instagram_url": "https://instagram.com/ahmadrizky",
    "linkedin_url": "https://linkedin.com/in/ahmadrizky",
    "is_kabinet_inti": true,
    "core_group": "wakil",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-sekda",
    "dinas_id": null,
    "nama": "Alya Ananta Taufik",
    "jabatan": "Sekretaris Daerah",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2023",
    "foto_url": "/vismayakriya/dinasvismayakriya/press release/Inti_Alya Ananta Taufik.webp",
    "instagram_url": "https://instagram.com/nabilaputri",
    "linkedin_url": "https://linkedin.com/in/nabilaputri",
    "is_kabinet_inti": true,
    "core_group": "sekretariat",
    "role_level": "pimpinan",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-benda",
    "dinas_id": null,
    "nama": "Ashyra Prasiwi",
    "jabatan": "Bendahara Daerah",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/press release/Inti_Ashyra Prasiwi.webp",
    "instagram_url": "https://instagram.com/zahraanindya",
    "linkedin_url": "https://linkedin.com/in/zahraanindya",
    "is_kabinet_inti": true,
    "core_group": "keuangan",
    "role_level": "pimpinan",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-audkes-1",
    "dinas_id": "d-audkes",
    "nama": "Equilibrilio Adilia",
    "jabatan": "Kepala Biro Audkes",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Equilibrilio Adilia.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-audkes-2",
    "dinas_id": "d-audkes",
    "nama": "Monica Cania",
    "jabatan": "Sekretaris Biro Audkes",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Monica Cania.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-audkes-3",
    "dinas_id": "d-audkes",
    "nama": "Naira Ramadhani Halil",
    "jabatan": "Bendahara Biro Audkes",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Naira Ramadhani Halil.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-audkes-4",
    "dinas_id": "d-audkes",
    "nama": "Muhammad Rafi Saddiq",
    "jabatan": "Staf Biro Audkes",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Muhammad Rafi Saddiq.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-audkes-5",
    "dinas_id": "d-audkes",
    "nama": "Aliyah Zahratul Salsa Dira",
    "jabatan": "Staf Biro Audkes",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Aliyah Zahratul Salsa Dira.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-audkes-6",
    "dinas_id": "d-audkes",
    "nama": "Habbiel Zidanu Arsa",
    "jabatan": "Staf Biro Audkes",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Habbiel Zidanu Arsa.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-audkes-7",
    "dinas_id": "d-audkes",
    "nama": "Shofiya Naura Jannah",
    "jabatan": "Staf Biro Audkes",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Shofiya Naura Jannah.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-audkes-8",
    "dinas_id": "d-audkes",
    "nama": "Rifdah Adela Putri",
    "jabatan": "Staf Biro Audkes",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Rifdah Adela Putri.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 8,
    "is_published": true
  },
  {
    "id": "s-kso-1",
    "dinas_id": "d-kso",
    "nama": "Muhammad Farrel Giovanni",
    "jabatan": "Kepala Biro KSO",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2023",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Muhammad Farrel Giovanni.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-kso-2",
    "dinas_id": "d-kso",
    "nama": "Adila Bintang",
    "jabatan": "Sekretaris Biro KSO",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Adila Bintang.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-kso-3",
    "dinas_id": "d-kso",
    "nama": "Aisyah Desti Mitalianti",
    "jabatan": "Bendahara KSO",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Aisyah Desti Mitalianti.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-kso-4",
    "dinas_id": "d-kso",
    "nama": "Alexandra Beatrice Sjamsuardi",
    "jabatan": "Staf KSO",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Alexandra Beatrice S..webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-kso-5",
    "dinas_id": "d-kso",
    "nama": "Endy Pardilian",
    "jabatan": "Staf KSO",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Endy Pardilian.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-kso-6",
    "dinas_id": "d-kso",
    "nama": "Filzi Jelila Inda Robbani",
    "jabatan": "Staf KSO",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Filzi Jelila Inda Robbani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-kso-7",
    "dinas_id": "d-kso",
    "nama": "Fazwa Nisabila",
    "jabatan": "Staf KSO",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Fazwa Nisabila.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-kso-8",
    "dinas_id": "d-kso",
    "nama": "Haziq Raihandira",
    "jabatan": "Staf KSO",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/KSO/KSO_Haziq Raihandira.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 8,
    "is_published": true
  },
  {
    "id": "s-adkesma-1",
    "dinas_id": "d-adkesma",
    "nama": "Ahmad Faiz Batubara",
    "jabatan": "Kepala Dinas Adkesma",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Ahmad Faiz Batubara.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-adkesma-2",
    "dinas_id": "d-adkesma",
    "nama": "Khalisah Iori Syakirah",
    "jabatan": "Sekretaris Dinas Adkesma",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Khalisah Iori Syakira.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-adkesma-3",
    "dinas_id": "d-adkesma",
    "nama": "Syakira Naura Jannah",
    "jabatan": "Bendahara Adkesma",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Syakira Naura Jannah.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-adkesma-4",
    "dinas_id": "d-adkesma",
    "nama": "Hana Rahmadini",
    "jabatan": "Staf Adkesma",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Hana Rahmadini.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-adkesma-5",
    "dinas_id": "d-adkesma",
    "nama": "Dwi Sonnia Rahmadani",
    "jabatan": "Staf Adkesma",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Dwi Sonnia Rahmadani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-adkesma-6",
    "dinas_id": "d-adkesma",
    "nama": "Zahra Nurmaya",
    "jabatan": "Staf Adkesma",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/adkesma_Zahra Nurmaya.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-adkesma-7",
    "dinas_id": "d-adkesma",
    "nama": "Muhamad Fajri Aulia",
    "jabatan": "Staf Adkesma",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_M.Fajri Aulia.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-adkesma-8",
    "dinas_id": "d-adkesma",
    "nama": "Abdul Jabbar",
    "jabatan": "Staf Adkesma",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Abdul Jabbar.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 8,
    "is_published": true
  },
  {
    "id": "s-eksternal-1",
    "dinas_id": "d-eksternal",
    "nama": "Muhammad Farid Al Hafizh",
    "jabatan": "Kepala Dinas Eksternal",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/eksternal/Eksternal_Muhammad Farid Al Hafizh.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-eksternal-2",
    "dinas_id": "d-eksternal",
    "nama": "Aisyah Widia Wati. H",
    "jabatan": "Sekretaris Dinas Eksternal",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Aisyah Widia Wati.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-eksternal-3",
    "dinas_id": "d-eksternal",
    "nama": "Zaskya Marvira",
    "jabatan": "Bendahara Eksternal",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Zaskya Marvira.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-eksternal-4",
    "dinas_id": "d-eksternal",
    "nama": "Muhammad Zaky Ilham",
    "jabatan": "Staf Eksternal",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Muhammad Zaky Ilham.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-eksternal-5",
    "dinas_id": "d-eksternal",
    "nama": "Keysa Ashilah Riyanto",
    "jabatan": "Staf Eksternal",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Keysa Ashilah Riyanti.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-eksternal-6",
    "dinas_id": "d-eksternal",
    "nama": "Weldia Novianda",
    "jabatan": "Staf Eksternal",
    "jurusan": "Teknik Informatika",
    "prodi": "Teknik Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Weldia Novianda.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-internal-1",
    "dinas_id": "d-internal",
    "nama": "Ferdian Rahman",
    "jabatan": "Kepala Dinas Internal",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Ferdian Rahman.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-internal-2",
    "dinas_id": "d-internal",
    "nama": "Adinda Queen Salsabilla",
    "jabatan": "Sekretaris Dinas Internal",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Adinda Queen Salsabilla.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-internal-3",
    "dinas_id": "d-internal",
    "nama": "Siti Kayla Reyhana",
    "jabatan": "Staf Internal",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Siti Kayla Reyhana.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-internal-4",
    "dinas_id": "d-internal",
    "nama": "Ramadhani Amelia Putri",
    "jabatan": "Staf Internal",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Ramadhani Amelia Putri.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-internal-5",
    "dinas_id": "d-internal",
    "nama": "Sasya Zamora",
    "jabatan": "Staf Internal",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Sasya Zamora.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-internal-6",
    "dinas_id": "d-internal",
    "nama": "Muhammad Yusuf",
    "jabatan": "Staf Internal",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Muhammad Yusuf.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-internal-7",
    "dinas_id": "d-internal",
    "nama": "Muhammad Arief Nasril",
    "jabatan": "Staf Internal",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Internal/Internal_Muhammad Arief Nasril.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-kastrat-1",
    "dinas_id": "d-kastrat",
    "nama": "Bayu Mutawakkil",
    "jabatan": "Kepala Dinas Kastrat",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Bayu Mutawakkil.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-kastrat-2",
    "dinas_id": "d-kastrat",
    "nama": "Rajel Novita",
    "jabatan": "Sekretaris Dinas Kastrat",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Rajel Novita.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-kastrat-3",
    "dinas_id": "d-kastrat",
    "nama": "Nadya Ulya Ramdhani",
    "jabatan": "Bendahara Kastrat",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Nadya Ulya Ramdhani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-kastrat-4",
    "dinas_id": "d-kastrat",
    "nama": "Muhammad Teguh Al Ihsan",
    "jabatan": "Staf Kastrat",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Muhammad Teguh Al Ihsan.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-kastrat-5",
    "dinas_id": "d-kastrat",
    "nama": "Adam Maulana",
    "jabatan": "Staf Kastrat",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Adam Maulana.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-kastrat-6",
    "dinas_id": "d-kastrat",
    "nama": "Muhammad Nafil Makarim",
    "jabatan": "Staf Kastrat",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Muhammad Nafil Makarim.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-kastrat-7",
    "dinas_id": "d-kastrat",
    "nama": "Luthfi Khairan Fauzan",
    "jabatan": "Staf Kastrat",
    "jurusan": "Teknik Informatika",
    "prodi": "Teknik Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Kastrat/Kastrat_Luthfi Khairan Fauzan.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-medinkraf-1",
    "dinas_id": "d-medinkraf",
    "nama": "Muhammad Ikhsan Pratama",
    "jabatan": "Kepala Dinas Medinkraf",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Muhammad Ikhsan Pratama.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-medinkraf-2",
    "dinas_id": "d-medinkraf",
    "nama": "Fazira Naysa",
    "jabatan": "Sekretaris Dinas Medinkraf",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Fazira Naysa.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-medinkraf-3",
    "dinas_id": "d-medinkraf",
    "nama": "Najma Hayett De Vitra",
    "jabatan": "Bendahara Medinkraf",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Najma Hayett De Vitra.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-medinkraf-4",
    "dinas_id": "d-medinkraf",
    "nama": "Adhitya Naufal",
    "jabatan": "Staf Medinkraf",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Adhitya Naufal.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-medinkraf-5",
    "dinas_id": "d-medinkraf",
    "nama": "Raditya Hafis Abyanka",
    "jabatan": "Staf Medinkraf",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Raditya Hafis Abyanka.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-medinkraf-6",
    "dinas_id": "d-medinkraf",
    "nama": "Nazwa Mutiara Sabila",
    "jabatan": "Staf Medinkraf",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Nazwa Mutiara Sabila.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-medinkraf-7",
    "dinas_id": "d-medinkraf",
    "nama": "Neza Kurnia Lahimi",
    "jabatan": "Staf Medinkraf",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Medinkraf/Medinkraf_Neza Kurnia Lahimi.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-psdm-1",
    "dinas_id": "d-psdm",
    "nama": "Zaki Alfurqani",
    "jabatan": "Kepala Dinas PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Zaki Alfurqani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-psdm-2",
    "dinas_id": "d-psdm",
    "nama": "Adinda Najwa Otvatiani",
    "jabatan": "Sekretaris Dinas PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Adinda Najwa Otvatiani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-psdm-3",
    "dinas_id": "d-psdm",
    "nama": "Farrah Aulia",
    "jabatan": "Bendahara PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Farrah Aulia.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-psdm-4",
    "dinas_id": "d-psdm",
    "nama": "Lathifa Zahra",
    "jabatan": "Staf PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Lathifa Zahra.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-psdm-5",
    "dinas_id": "d-psdm",
    "nama": "Nabila Syahrani",
    "jabatan": "Staf PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Nabila Syahrani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-psdm-6",
    "dinas_id": "d-psdm",
    "nama": "Rembrand Sardi",
    "jabatan": "Staf PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Rembrand Sardi.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-psdm-7",
    "dinas_id": "d-psdm",
    "nama": "Anatasya Noveralda",
    "jabatan": "Staf PSDM",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Anatasya Noveralda.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-psdm-8",
    "dinas_id": "d-psdm",
    "nama": "Ghinada Fathanawafa Algma",
    "jabatan": "Staf PSDM",
    "jurusan": "Informatika",
    "prodi": "Informatika",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/PSDM/PSDM_Ghinada Fathanawafa Algma.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 8,
    "is_published": true
  },
  {
    "id": "s-ristek-1",
    "dinas_id": "d-ristek",
    "nama": "Arib Jilham",
    "jabatan": "Kepala Dinas Ristek",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Arib Jilham.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-ristek-2",
    "dinas_id": "d-ristek",
    "nama": "Ayesah Lutfiah Maharani",
    "jabatan": "Sekretaris Dinas Ristek",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Ayesah Lutfiah Maharani.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-ristek-3",
    "dinas_id": "d-ristek",
    "nama": "Dwimirza Intania Arsy",
    "jabatan": "Bendahara Ristek",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Dwimirza Intania Arsy.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-ristek-4",
    "dinas_id": "d-ristek",
    "nama": "Raffael Syahadat Fahlevi",
    "jabatan": "Staf Ristek",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Raffael Syahadat Fahlevi.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-ristek-5",
    "dinas_id": "d-ristek",
    "nama": "Bintang Veraldi Nibraceae",
    "jabatan": "Staf Ristek",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Bintang Veraldi Nibraceae.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-ristek-6",
    "dinas_id": "d-ristek",
    "nama": "Salsabiil Aqiilah",
    "jabatan": "Staf Ristek",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Salsabiil Aqiilah.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-ristek-7",
    "dinas_id": "d-ristek",
    "nama": "Davina Noerfazhira",
    "jabatan": "Staf Ristek",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Ristek/Ristek_Davina Noerfazhira.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-sosmasling-1",
    "dinas_id": "d-sosmasling",
    "nama": "Faiz Anargya",
    "jabatan": "Kepala Dinas Sosmasling",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Faiz Anargya.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 1,
    "is_published": true
  },
  {
    "id": "s-sosmasling-2",
    "dinas_id": "d-sosmasling",
    "nama": "Zhafira Fatihah Oswiputri",
    "jabatan": "Sekretaris Dinas Sosmasling",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Zhafira Fatihah Oswiputri.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "https://linkedin.com",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "pimpinan",
    "urutan": 2,
    "is_published": true
  },
  {
    "id": "s-sosmasling-3",
    "dinas_id": "d-sosmasling",
    "nama": "Alisha Zhahira Zulfis",
    "jabatan": "Bendahara Sosmasling",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Alisha Zhahira Zulfis.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 3,
    "is_published": true
  },
  {
    "id": "s-sosmasling-4",
    "dinas_id": "d-sosmasling",
    "nama": "Kevin Andhika",
    "jabatan": "Staf Sosmasling",
    "jurusan": "Teknik Komputer",
    "prodi": "Teknik Komputer",
    "angkatan": "2024",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Kevin Andhika.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 4,
    "is_published": true
  },
  {
    "id": "s-sosmasling-5",
    "dinas_id": "d-sosmasling",
    "nama": "Yollin Irwan",
    "jabatan": "Staf Sosmasling",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Yollin Irawan.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 5,
    "is_published": true
  },
  {
    "id": "s-sosmasling-6",
    "dinas_id": "d-sosmasling",
    "nama": "Nadine Latisha Elanda",
    "jabatan": "Staf Sosmasling",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Nadine Latisha Elanda.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 6,
    "is_published": true
  },
  {
    "id": "s-sosmasling-7",
    "dinas_id": "d-sosmasling",
    "nama": "Ultan Pradipa Al Fitra",
    "jabatan": "Staf Sosmasling",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_Ultan Pradipa Al Fitra.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 7,
    "is_published": true
  },
  {
    "id": "s-sosmasling-8",
    "dinas_id": "d-sosmasling",
    "nama": "M. Ghaza Pratama",
    "jabatan": "Staf Sosmasling",
    "jurusan": "Sistem Informasi",
    "prodi": "Sistem Informasi",
    "angkatan": "2025",
    "foto_url": "/vismayakriya/dinasvismayakriya/staff release/Sosmas/Sosmas_M. Ghaza Pratama.webp",
    "instagram_url": "https://instagram.com",
    "linkedin_url": "",
    "is_kabinet_inti": false,
    "core_group": "",
    "role_level": "fungsionaris",
    "urutan": 8,
    "is_published": true
  }
];

export const FALLBACK_PROGRAMS: PublicProgram[] = [
  {
    "id": "p-1",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Maternal (Manajemen Kinerja Internal)",
    "slug": "maternal",
    "kategori": "Administrasi & Internal",
    "deskripsi": "Menjaga kebersihan dan kerapian sekretariat melalui sistem piket rutin serta penyusunan SOP dan PAP guna menciptakan lingkungan kerja yang nyaman dan teratur.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Sekretariat BEM KM FTI UNAND",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Piket",
      "SOP",
      "PAP",
      "Disiplin"
    ],
    "objectives": [
      "Program rutin pemeliharaan kebersihan dan kerapian ruang kesekretariatan BEM KM FTI UNAND sebagai penunjang kenyamanan dan produktivitas kerja pengurus."
    ],
    "activity_format": "Menetapkan jadwal piket dan sistem absensi, melakukan pemantauan serta evaluasi, pemberian sanksi bagi yang tidak melaksanakan tugas, serta penyusunan dan distribusi SOP dan PAP sebagai pedoman kerja pengurus, terdapat juga sistem poin untuk setiap pengurus BEM KM FTI UNAND.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-2",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Sentra Arsip",
    "slug": "sentra-arsip",
    "kategori": "Administrasi",
    "deskripsi": "Mengelola surat masuk dan surat keluar serta inventaris BEM KM FTI UNAND secara tertib. Program ini juga mencakup pengelolaan seluruh barang inventaris BEM KM FTI UNAND secara rapi dan terdata.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Sekretariat BEM KM FTI UNAND",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Arsip",
      "Surat",
      "Inventaris"
    ],
    "objectives": [
      "Program pengelolaan administrasi surat masuk dan keluar serta inventaris BEM KM FTI UNAND secara tertib dan terorganisir selama masa kepengurusan."
    ],
    "activity_format": "Melakukan pencatatan dan pengarsipan surat masuk–keluar menggunakan Microsoft Excel, berkoordinasi dengan pengurus terkait administrasi surat, melakukan pelabelan dan pengelolaan inventaris secara tertib dan terorganisir, termasuk dalam hal pengadaan barang, serta pemeliharaan barang yang ada pada inventaris BEM KM FTI UNAND.",
    "target_audience": "Surat-surat dan inventaris di dalam Sekretariat BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-3",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Internal Performance Review",
    "slug": "internal-performance-review",
    "kategori": "Evaluasi & Audit",
    "deskripsi": "Memberikan evaluasi menyeluruh terhadap progress program kerja yang telah terlaksana dari setiap dinas dan biro dalam BEM KM FTI UNAND 2025/2026.",
    "tanggal": "3x Selama Kepengurusan",
    "lokasi": "Ruangan Kelas & Online Meeting",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Evaluasi",
      "Audit",
      "Kinerja"
    ],
    "objectives": [
      "Program evaluasi berkala terhadap progress program kerja dan kendala yang dihadapi setiap dinas dan biro dalam BEM KM FTI UNAND 2025/2026."
    ],
    "activity_format": "Evaluasi pengurus dilaksanakan melalui pertemuan seluruh pengurus BEM KM FTI UNAND 2025/2026. Pertemuan ini mencakup evaluasi pelaksanaan program kerja setiap dinas dan biro, serta penilaian kinerja seluruh pengurus sebagai bentuk pengukuran pencapaian selama kepengurusan berlangsung.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-4",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Harmoni Vismayakriya",
    "slug": "harmoni-vismayakriya",
    "kategori": "Internal & Keakraban",
    "deskripsi": "Sebagai sarana refreshing sekaligus mempererat kebersamaan dan kedekatan antar seluruh pengurus BEM KM FTI UNAND 2025/2026.",
    "tanggal": "2x Selama Kepengurusan",
    "lokasi": "Lapangan Golf, Pantai, dll.",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Refreshing",
      "Kebersamaan",
      "Soliditas"
    ],
    "objectives": [
      "Program kegiatan nonformal sebagai sarana refreshing sekaligus mempererat kebersamaan dan hubungan antar seluruh pengurus BEM KM FTI UNAND 2025/2026."
    ],
    "activity_format": "Penyelenggaraan kegiatan pertemuan seluruh pengurus BEM KM FTI UNAND 2025/2026 dalam suasana nonformal sebagai sarana membangun komunikasi yang baik, mempererat kebersamaan, dan memperkuat soliditas antar pengurus melalui rangkaian kegiatan yang bersifat rekreatif dan menyenangkan.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-5",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Staff of The Month",
    "slug": "sotm",
    "kategori": "Apresiasi",
    "deskripsi": "Program apresiasi bulanan bagi pengurus BEM KM FTI UNAND 2025/2026 yang menunjukkan kinerja dan dedikasi terbaik selama masa kepengurusan.",
    "tanggal": "1x Setiap Bulan",
    "lokasi": "Akun Instagram BEM KM FTI & Mading Sekretariat",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Apresiasi",
      "Reward",
      "Motivasi"
    ],
    "objectives": [
      "Program apresiasi yang bertujuan menghargai pencapaian dan menumbuhkan semangat serta motivasi seluruh pengurus BEM KM FTI UNAND 2025/2026 dalam menjalankan tanggung jawabnya."
    ],
    "activity_format": "Program Staff of the Month merupakan bentuk apresiasi bagi satu pengurus terpilih yang menunjukkan kinerja terbaik, dengan penghargaan berupa publikasi pada Instagram dan mading FTI serta uang tunai atas kesepakatan bersama.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-6",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Ornament (Organizational Development)",
    "slug": "ornament",
    "kategori": "Pengembangan Organisasi",
    "deskripsi": "Meningkatkan mutu dan pemahaman organisasi bagi seluruh pengurus BEM KM FTI UNAND 2025/2026, sekaligus membangun kesadaran akan peran dan tanggung jawab dalam kepengurusan.",
    "tanggal": "Agustus 2026",
    "lokasi": "Ruang Seminar",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Wawasan",
      "Organisasi",
      "Upgrade"
    ],
    "objectives": [
      "Meningkatkan pemahaman, wawasan, dan kemampuan organisasi pengurus BEM KM FTI UNAND, serta menumbuhkan kesadaran, tanggung jawab, dan semangat dalam menjalankan kepengurusan secara optimal."
    ],
    "activity_format": "Kegiatan ini dilaksanakan dalam bentuk pertemuan seluruh pengurus BEM KM FTI UNAND 2025/2026 yang bersifat semi formal, menghadirkan pemateri berpengalaman guna meningkatkan wawasan, kemampuan organisasi, dan membangun semangat kepengurusan secara menyeluruh.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-7",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Jejak Pengabdian",
    "slug": "jejak-pengabdian",
    "kategori": "Penutupan Kepengurusan",
    "deskripsi": "Program penutup kepengurusan sebagai bentuk apresiasi dan kenangan bersama atas dedikasi seluruh pengurus BEM KM FTI UNAND 2025/2026 selama menjalankan amanah kepengurusan.",
    "tanggal": "Di Akhir Kepengurusan",
    "lokasi": "Convention Hall",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Perpisahan",
      "Apresiasi",
      "Kenangan"
    ],
    "objectives": [
      "Program penutup kepengurusan sebagai ungkapan terima kasih dan apresiasi kepada seluruh pengurus BEM KM FTI UNAND 2025/2026 atas dedikasi yang telah diberikan selama masa kepengurusan."
    ],
    "activity_format": "Rangkaian kegiatan sebagai bentuk perayaan dan ungkapan terima kasih kepada seluruh pengurus BEM KM FTI UNAND 2025/2026 atas dedikasi dan amanah yang telah dijalankan selama masa kepengurusan.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-8",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "Certificate of Service",
    "slug": "certificate-of-service",
    "kategori": "Penghargaan Resmi",
    "deskripsi": "Program pemberian sertifikat kepada seluruh pengurus aktif BEM KM FTI UNAND 2025/2026 sebagai bukti pengakuan atas kontribusi dan dedikasi selama masa kepengurusan.",
    "tanggal": "Di Akhir Kepengurusan",
    "lokasi": "Sekretariat BEM KM FTI UNAND",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Sertifikat",
      "Penghargaan",
      "Legalitas"
    ],
    "objectives": [
      "Program pemberian sertifikat sebagai bentuk penghargaan resmi kepada seluruh pengurus BEM KM FTI UNAND 2025/2026 atas kinerja dan kontribusi selama masa kepengurusan."
    ],
    "activity_format": "Melakukan pendataan seluruh pengurus BEM KM FTI UNAND beserta dinas/biro dan jabatannya, dilanjutkan dengan pencetakan dan pembagian sertifikat kepada seluruh anggota aktif pada akhir masa kepengurusan.",
    "target_audience": "Pengurus BEM KM FTI UNAND 2025/2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-9",
    "dinas_id": "d-audkes",
    "dinas_nama": "Biro Audkes",
    "dinas_slug": "audkes",
    "nama": "VisMart",
    "slug": "vismart",
    "kategori": "Usaha Mandiri",
    "deskripsi": "Kegiatan penjualan kebutuhan KM FTI UNAND secara offline di sekretariat guna memudahkan seluruh KM FTI UNAND dalam memenuhi kebutuhannya.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Sekretariat BEM KM FTI UNAND",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Audkes",
      "Kantin",
      "Offline",
      "Layanan"
    ],
    "objectives": [
      "Mempermudah pemenuhan kebutuhan KM FTI UNAND melalui penyediaan barang secara langsung di sekretariat dengan sistem yang terorganisir dan efisien."
    ],
    "activity_format": "Menyediakan makanan ringan dan minuman bagi mahasiswa FTI UNAND, dengan pengecekan dan penambahan produk setiap minggu, pencatatan pengeluaran dan pemasukan, stok produk, serta akumulasi untung rugi secara berkala.",
    "target_audience": "Mahasiswa Fakultas Teknologi Informasi",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-10",
    "dinas_id": "d-kso",
    "dinas_nama": "Biro KSO",
    "dinas_slug": "kso",
    "nama": "RUKES (Ruang Kesenian)",
    "slug": "rukes",
    "kategori": "Seni & Seni Tari",
    "deskripsi": "Ruang Kegiatan Seni (RUKES) merupakan program kerja Bidang Kesenian dan Olahraga (KSO) yang menjadi wadah bagi mahasiswa FTI untuk menyalurkan dan mengembangkan minat serta bakat di bidang seni, khususnya seni tari. Kegiatan ini berfokus pada latihan rutin dan persiapan penampilan untuk mendukung berbagai acara fakultas maupun kegiatan BEM.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "PKM Fakultas Teknologi Informasi",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "KSO",
      "Seni",
      "Tari",
      "Penampilan"
    ],
    "objectives": [
      "Menjadi wadah bagi mahasiswa FTI dalam mengembangkan minat dan bakat di bidang seni tari, serta menyediakan pengisi acara yang menarik yang dapat memeriahkan suatu acara fakultas."
    ],
    "activity_format": "Melaksanakan latihan intensif sebulan sebelum penampilan (3-4 minggu), disertai pemantauan dan pengontrolan latihan melalui absensi, serta menampilkan pertunjukan pada acara besar Fakultas maupun event BEM.",
    "target_audience": "Seluruh mahasiswa Fakultas Teknologi Informasi",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-11",
    "dinas_id": "d-kso",
    "dinas_nama": "Biro KSO",
    "dinas_slug": "kso",
    "nama": "RUKO (Ruang Kegiatan Olahraga)",
    "slug": "ruko",
    "kategori": "Olahraga",
    "deskripsi": "Ruang Kegiatan Olahraga merupakan wadah bagi mahasiswa FTI untuk menyalurkan minat di bidang olahraga, khususnya basket dan futsal. Kegiatan ini dilakukan secara rutin, dalam rangka mempersiapkan untuk lomba atau turnamen yang melibatkan perwakilan fakultas.",
    "tanggal": "Basket: Setiap Kamis | Futsal: Setiap Rabu",
    "lokasi": "Basket: Ampang Arena Basketball / HBT | Futsal: KM Futsal / 777 Futsal",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "KSO",
      "Basket",
      "Futsal",
      "Latihan"
    ],
    "objectives": [
      "Menjadi wadah bagi mahasiswa FTI di bidang olahraga."
    ],
    "activity_format": "Latihan Rutin.",
    "target_audience": "Mahasiswa Fakultas Teknologi Informasi",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-12",
    "dinas_id": "d-kso",
    "dinas_nama": "Biro KSO",
    "dinas_slug": "kso",
    "nama": "FTI CUP",
    "slug": "fti-cup",
    "kategori": "Turnamen Olahraga",
    "deskripsi": "Turnamen futsal dan basket antar perwakilan angkatan dan jurusan di FTI, yang bertujuan sebagai wadah kompetisi dan kebersamaan antar mahasiswa.",
    "tanggal": "November 2026",
    "lokasi": "Menyesuaikan",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "KSO",
      "Turnamen",
      "Futsal",
      "Basket"
    ],
    "objectives": [
      "Meningkatkan sportivitas dan semangat kompetisi mahasiswa, mempererat hubungan antar mahasiswa FTI, serta menjadi sarana penyaluran minat dan bakat di bidang olahraga."
    ],
    "activity_format": "Turnamen futsal dan basket antar mahasiswa FTI",
    "target_audience": "Mahasiswa FTI",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-13",
    "dinas_id": "d-kso",
    "dinas_nama": "Biro KSO",
    "dinas_slug": "kso",
    "nama": "FTI SPORT",
    "slug": "fti-sport",
    "kategori": "Olahraga Pengurus",
    "deskripsi": "FTI sport merupakan kegiatan olahraga yang diselenggarakan untuk mahasiswa BEM FTI sebagai sarana menyalurkan minat dan bakat di bidang olahraga. Kegiatan ini juga bertujuan untuk mempererat hubungan antara anggota BEM KM FTI melalui aktivitas yang sehat dan kebersamaan.",
    "tanggal": "2 bulan sekali (Juni, Agustus, Oktober, November)",
    "lokasi": "Lapangan Queen",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "KSO",
      "Olahraga",
      "Sehat",
      "Kebersamaan"
    ],
    "objectives": [
      "Menyalurkan minat dan bakat pengurus BEM FTI di bidang olahraga.",
      "Meningkatkan kebersamaan dan solidaritas antar pengurus BEM KM FTI UNAND.",
      "Mendorong gaya hidup sehat di lingkungan BEM KM FTI."
    ],
    "activity_format": "Kegiatan olahraga bersama.",
    "target_audience": "Pengurus BEM KM FTI UNAND",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-14",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "DataBase",
    "slug": "database",
    "kategori": "Data & Pendataan",
    "deskripsi": "Sebagai media layanan dalam menampung data (permasalahan UKT, KIP-K, Magang dan beasiswa ) mahasiswa FTI).",
    "tanggal": "Selama Masa Kepengurusan",
    "lokasi": "Google Form, Google Drive.",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Database",
      "Survei",
      "UKT"
    ],
    "objectives": [
      "Data digunakan sebagai alat pembantu untuk menyelesaikan permasalahan di KM FTI."
    ],
    "activity_format": "Pelaksanaan survei kepada KM FTI guna mengumpulkan data.",
    "target_audience": "KM FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-15",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "Sekawan",
    "slug": "sekawan",
    "kategori": "Seminar Kemahasiswaan",
    "deskripsi": "Kegiatan seminar yang dilakukan untuk mahasiswa FTI terkait persiapan mengikuti program beasiswa dan seminar terkait prospek kerja lulusan FTI serta menyebar informasi seminar seputar kemahasiswaan.",
    "tanggal": "Juni & Oktober",
    "lokasi": "Seminar F Universitas Andalas, Via Gmeet/Zoom",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Seminar",
      "Beasiswa",
      "Magang"
    ],
    "objectives": [
      "Pengenalan lembaga penyedia beasiswa serta perusahaan target tempat magang agar meningkatkan persentase kemungkinan diterimanya KM FTI dalam beasiswa dan company tempat magang terkait."
    ],
    "activity_format": "Pelaksanaan seminar dengan tema prospek kerja dan beasiswa.",
    "target_audience": "Mahasiswa Fakultas Teknologi Informasi.",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-16",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "Interscholar",
    "slug": "interscholar",
    "kategori": "Informasi Beasiswa",
    "deskripsi": "Membagikan dan mensosialisasikan Info-info terkait beasiswa dan magang baik dari dalam maupun luar universitas, negeri maupun swasta.",
    "tanggal": "Selama Masa Kepengurusan.",
    "lokasi": "Instagram, WhatsApp.",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Beasiswa",
      "Magang",
      "Info"
    ],
    "objectives": [
      "Mempercepat penyebaran informasi terhadap KM FTI"
    ],
    "activity_format": "Membagikan dan mensosialisasikan Info-info terkait beasiswa dan magang baik dari dalam maupun luar universitas, negeri maupun swasta.",
    "target_audience": "Mahasiswa KM FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-17",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "IPK+",
    "slug": "ipk-plus",
    "kategori": "Akademik & Belajar",
    "deskripsi": "Sebagai sarana penyimpanan soal-soal ujian, e-book, cheatsheet, dan materi untuk membantu mahasiswa FTI dalam perkuliahan.",
    "tanggal": "H-5 UTS/UAS",
    "lokasi": "Google Drive",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Bank Soal",
      "E-Book",
      "Materi"
    ],
    "objectives": [
      "Membantu mahasiswa KM FTI mendapatkan akses lebih mudah kepada bahan belajar yang dapat meningkatkan nilai akademik."
    ],
    "activity_format": "Pengumpulan e-book, soal-soal latihan, UTS dan UAS dalam satu database open access untuk seluruh mahasiswa KM FTI.",
    "target_audience": "Mahasiswa Fakultas Teknologi Informasi.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-18",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "Sahabat FTI",
    "slug": "sahabat-fti",
    "kategori": "Advokasi & Layanan",
    "deskripsi": "Sebagai layanan untuk mahasiswa FTI bisa menyampaikan permasalahan atau keluh kesah yang menghambat perkuliahan.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "WhatsApp",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Advokasi",
      "Keluh Kesah",
      "Aspirasi"
    ],
    "objectives": [
      "ADKESMA menjadi sarana penampungan aspirasi dan keluh kesah mahasiswa sehingga permasalahan di lingkungan KM FTI"
    ],
    "activity_format": "ADKESMA menjadi pusat aduan mahasiswa KM FTI untuk menyampaikan aspirasi serta permasalahan yang dirasa menghambat selama masa perkuliahan.",
    "target_audience": "Mahasiswa KM FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-19",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "Mabacare",
    "slug": "mabacare",
    "kategori": "Layanan Mahasiswa Baru",
    "deskripsi": "Sebagai media layanan dengan melakukan pendataan mahasiswa baru dan memberikan bantuan serta edukasi mengenai hal-hal yang berkaitan dengan Fakultas Teknologi Informasi kepada mahasiswa baru",
    "tanggal": "Minggu ke 1 April s/d Minggu ke 1 September",
    "lokasi": "Instagram, WhatsApp Group.",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Maba",
      "Pendataan",
      "Edukasi"
    ],
    "objectives": [
      "Mempercepat alur informasi kepada mahasiswa baru dan meminimalisir misinformasi."
    ],
    "activity_format": "Media layanan dengan melakukan pendataan mahasiswa baru, dan memberikan bantuan serta edukasi mengenai hal-hal yang berkaitan dengan Fakultas Teknologi Informasi kepada Mahasiswa Baru.",
    "target_audience": "Mahasiswa Baru  FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-20",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "Advotalk",
    "slug": "advotalk",
    "kategori": "Audiensi Akademik",
    "deskripsi": "Sarana advokasi permasalahan mahasiswa dan audiensi terkait informasi-informasi akademik yang akan disampaikan kepada mahasiswa Teknologi Informasi.",
    "tanggal": "Selama Masa Kepengurusan",
    "lokasi": "Fakultas Teknologi Informasi",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "Advotalk",
      "Audiensi",
      "Akademik"
    ],
    "objectives": [
      "Bentuk cepat tanggap ADKESMA dalam penyelesaian masalah di lingkungan KM FTI sebelum diselesaikan di tingkat lebih serius."
    ],
    "activity_format": "Bincang singkat secara semi-formal dengan para petinggi di lingkungan KM FTI dalam rangka mendiskusikan permasalahan ringan di lingkungan KM FTI.",
    "target_audience": "Mahasiswa KM FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-21",
    "dinas_id": "d-adkesma",
    "dinas_nama": "Dinas Adkesma",
    "dinas_slug": "adkesma",
    "nama": "Vismacare",
    "slug": "vismacare",
    "kategori": "Bantuan Finansial",
    "deskripsi": "Sebagai sarana untuk menyalurkan sumbangan untuk mahasiswa yang terkendala UKT",
    "tanggal": "1x Dalam Masa Kepengurusan (Mendekati Pembayaran UKT)",
    "lokasi": "Whatsapp, Instagram",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Adkesma",
      "UKT",
      "Donasi",
      "Sumbangan"
    ],
    "objectives": [
      "Membantu menyelesaikan permasalah UKT bagi KM FTI yang terkendala."
    ],
    "activity_format": "Mengadakan open donasi dan menyalurkan hasil donasi kepada Mahasiswa KM FTI yang terkendala dalam permasalahan UKT.",
    "target_audience": "Mahasiswa KM FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-22",
    "dinas_id": "d-eksternal",
    "dinas_nama": "Dinas Eksternal",
    "dinas_slug": "eksternal",
    "nama": "BEM Visit",
    "slug": "bem-visit",
    "kategori": "Diplomasi & Relasi",
    "deskripsi": "Memperkenalkan FTI serta menjalin silaturahmi dengan BEM KM Fakultas lain maupun organisasi, baik di lingkungan UNAND maupun di luar UNAND",
    "tanggal": "April 2026 - September 2026",
    "lokasi": "Universitas Andalas",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Eksternal",
      "Diplomasi",
      "BEM Visit",
      "Silaturahmi"
    ],
    "objectives": [
      "Memperkenalkan FTI, menjalin silaturahmi dan melakukan sharing session dengan BEM KM Fakultas lain/organisasi, baik yang didalam UNAND maupun diluar UNAND."
    ],
    "activity_format": "Melakukan kegiatan mengunjungi dan dikunjungi oleh BEM KM FTI ke BEM KM lain/organisasi yang ada di kampus maupun luar kampus dan melakukan diskusi untuk mempererat hubungan kedepannya.",
    "target_audience": "BEM Fakultas/Organisasi di UNAND atau diluar UNAND",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-23",
    "dinas_id": "d-eksternal",
    "dinas_nama": "Dinas Eksternal",
    "dinas_slug": "eksternal",
    "nama": "Explore FTI",
    "slug": "explore-fti",
    "kategori": "Promosi & Sosialisasi",
    "deskripsi": "Memperkenalkan FTI kepada siswa sekolah dari akademis sampai non-akademis dan Memotivasi siswa untuk mau melanjutkan pendidikan ke jenjang berikutnya.",
    "tanggal": "Agustus-September 2026",
    "lokasi": "SMA 2 Padang, SMA 3 Padang, SMA 1 Pariaman (Opsional)",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Eksternal",
      "SMA",
      "Promosi",
      "Jurusan"
    ],
    "objectives": [
      "Memperkenalkan FTI kepada siswa sekolah serta menarik minat mereka untuk melanjutkan pendidikan di bidang terkait."
    ],
    "activity_format": "Memberikan edukasi kepada siswa dan siswi kelas XII terkait pentingnya peran teknologi dan mempromosikan Fakultas Teknologi Informasi serta ketiga jurusan didalamnya.",
    "target_audience": "Siswa/i SLTA Sederajat",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-24",
    "dinas_id": "d-eksternal",
    "dinas_nama": "Dinas Eksternal",
    "dinas_slug": "eksternal",
    "nama": "Media Partner",
    "slug": "media-partner",
    "kategori": "Kemitraan",
    "deskripsi": "Media partner merupakan kegiatan yang mempromosikan suatu kegiatan yang diadakan oleh FTI dan lembaga lain sebagai bentuk kerjasama sesuai dengan kesepakatan yang di buat serta mencari mitra kerjasama (partnership) untuk mendapatkan keuntungan bagi BEM KM FTI",
    "tanggal": "Selama periode kepengurusan.",
    "lokasi": "Universitas Andalas",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Eksternal",
      "Media Partner",
      "Kerjasama",
      "Partnership"
    ],
    "objectives": [
      "Membangun kerja sama strategis dengan berbagai pihak guna mendukung keberlangsungan dan pengembangan kegiatan FTI."
    ],
    "activity_format": "Media partner merupakan kegiatan yang mempromosikan suatu kegiatan yang diadakan oleh FTI dan lembaga lain sebagai bentuk kerjasama sesuai dengan kesepakatan yang dibuat.",
    "target_audience": "Pihak partnership dan sosial media BEM.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-25",
    "dinas_id": "d-eksternal",
    "dinas_nama": "Dinas Eksternal",
    "dinas_slug": "eksternal",
    "nama": "FTI Reconnect",
    "slug": "fti-reconnect",
    "kategori": "Alumni Insight",
    "deskripsi": "Menjalin tali silaturahmi bersama alumni serta mendapat insight baru mengenai dunia kerja/ kehidupan setelah menamatkan perkuliahan.",
    "tanggal": "Oktober 2026",
    "lokasi": "Gedung seminar/gedung kelas Universtas Andalas",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Eksternal",
      "Alumni",
      "IKA FTI",
      "Dunia Kerja"
    ],
    "objectives": [
      "Memperkuat relasi dengan alumni dan memberikan perspektif mengenai dunia kerja setelah perkuliahan."
    ],
    "activity_format": "Mengadakan temu ramah/forum diskusi bersama alumni. Dengan ditetapkannya sebuah tema dari acara “Alumni Insight” hingga dapat menjalin hubungan baik melalui seminar dengan mengundang IKA FTI.",
    "target_audience": "IKA FTI UNAND dan KM FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-26",
    "dinas_id": "d-eksternal",
    "dinas_nama": "Dinas Eksternal",
    "dinas_slug": "eksternal",
    "nama": "FTI FutureLink",
    "slug": "fti-futurelink",
    "kategori": "Kunjungan Industri",
    "deskripsi": "Memperkenalkan FTI serta menjalin silaturahmi dan kerjasama serta mendapat gambaran mengenai perusahaan, budaya kerja perusahaan dan rekrutmen karyawan terutama untuk lulusan FTI.",
    "tanggal": "Oktober 2026",
    "lokasi": "Kominfo, PT. Semen Padang",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Eksternal",
      "Industri",
      "Perusahaan",
      "Rekrutmen"
    ],
    "objectives": [
      "Membangun hubungan dengan pihak industri sekaligus memberikan wawasan mengenai dunia kerja, budaya perusahaan, dan peluang karir bagi lulusan FTI."
    ],
    "activity_format": "Melakukan kunjungan ke Perusahaan yang memanfaatkan teknologi informasi untuk menambah relasi, pengalaman dan pengetahuan terkait dunia kerja.",
    "target_audience": "Perusahaan atau start up yang memanfaatkan teknologi informasi.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-27",
    "dinas_id": "d-eksternal",
    "dinas_nama": "Dinas Eksternal",
    "dinas_slug": "eksternal",
    "nama": "Delegasi",
    "slug": "delegasi",
    "kategori": "Representasi BEM",
    "deskripsi": "Mewakili serta memenuhi undangan dari pihak eksternal, seperti organisasi mahasiswa, instansi, maupun lembaga lainnya, sebagai bentuk representasi BEM untuk menjalin komunikasi, memperluas relasi, serta menjaga citra FTI di lingkungan eksternal.",
    "tanggal": "Selama masa kepengurusan.",
    "lokasi": "Fleksibel sesuai dengan lokasi yang diselenggarakan oleh pihak pengundang.",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Eksternal",
      "Delegasi",
      "Representasi",
      "Undangan"
    ],
    "objectives": [
      "Mewakili BEM dalam menjalin komunikasi, memperluas relasi, serta mengikuti berbagai agenda yang diselenggarakan oleh pihak pengundang."
    ],
    "activity_format": "Mengirim perwakilan untuk menghadiri berbagai agenda eksternal yang dilaksanakan di lingkungan universitas andalas maupun di luar kampus sesuai lokasi yang ditentukan.",
    "target_audience": "Pihak - pihak yang mengundang BEM KM FTI, baik dari dalam maupun luar lingkungan Universitas Andalas.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-28",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "Bakti FTI",
    "slug": "bakti-fti",
    "kategori": "Orientasi Kampus",
    "deskripsi": "Kegiatan untuk memperkenalkan hal terkait kemahasiswaan, organisasi, maupun lingkungan belajar di Fakultas Teknologi Informasi kepada mahasiswa baru.",
    "tanggal": "14 & 17 Agustus 2026",
    "lokasi": "Seminar E, F dan Aula Pasca Sarjana (Hari 1) | Gedung Serbaguna Hukum (Hari 2)",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "Bakti",
      "Maba",
      "Orientasi"
    ],
    "objectives": [
      "Untuk memperkenalkan hal terkait kemahasiswaan, organisasi, maupun lingkungan belajar di Fakultas Teknologi Informasi kepada mahasiswa baru."
    ],
    "activity_format": "Pembentukan panitia Bakti FTI 2026, koordinasi rutin dengan panitia, dan mengawasi jalannya kegiatan BAKTI FTI yang dilaksanakan oleh kepanitian angkatan 2024.",
    "target_audience": "Mahasiswa baru FTI angkatan 2026",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-29",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "VisGo",
    "slug": "visgo",
    "kategori": "Gotong Royong",
    "deskripsi": "Melaksanakan kegiatan gotong royong dalam menjaga PKM yang dilaksanakan bersama oleh lembaga-lembaga di lingkungan FTI. Kegiatan ini dilakukan melalui pembersihan PKM secara bersama-sama sebagai bentuk kerja bersama dalam merawat ruang kegiatan mahasiswa.",
    "tanggal": "VisGo 1: 9 September 2026",
    "lokasi": "PKM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "VisGo",
      "Goro",
      "PKM"
    ],
    "objectives": [
      "Mewujudkan lingkungan PKM FTI yang bersih dan nyaman serta mempererat kerja sama antar anggota BEM KM FTI dengan lembaga dan UKMF di FTI."
    ],
    "activity_format": "Membersihkan PKM FTI secara gotong royong serta memastikan goro terlaksana secara kekeluargaan dan saling tolong menolong.",
    "target_audience": "BEM KM FTI dan lembaga atau UKMF di FTI.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-30",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "FTI Parade",
    "slug": "fti-parade",
    "kategori": "Selebrasi Wisuda",
    "deskripsi": "Kegiatan arak-arak dengan menggabungkan ketiga himpunan dan membawa nama FTI untuk menyambut wisudawan FTI sekaligus menjadi sarana mempererat rasa kebersamaan antar KM FTI.",
    "tanggal": "Wisuda II - V Selama masa Kepengurusan",
    "lokasi": "Auditorium menuju FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "Parade",
      "Wisuda",
      "Kebersamaan"
    ],
    "objectives": [
      "Untuk melepas wisudawan dan sebagai sarana silaturahmi antara KM FTI dan wisudawan yang akan dilepas."
    ],
    "activity_format": "Melepas wisudawan dengan mengantarkan wisudawan dari Auditorium menuju FTI serta memeriahkan wisuda FTI oleh KM FTI.",
    "target_audience": "KM FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-31",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "InKor",
    "slug": "inkor",
    "kategori": "Koordinasi Ormawa",
    "deskripsi": "Sebuah forum yang mewadahi ORMAWA di FTI untuk berdiskusi dan berkoordinasi terkait isu, saran, rencana terkait permasalahan yang ada di lingkungan FTI.",
    "tanggal": "InKor 1: Kamis, 23 April 2026 | InKor 2: Kamis, 20 Agustus 2026",
    "lokasi": "Ruang Rapat FTI",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "InKor",
      "Ormawa",
      "Diskusi"
    ],
    "objectives": [
      "Menjalin komunikasi dan koordinasi antar lembaga yang ada di FTI."
    ],
    "activity_format": "Melakukan diskusi terkait isu/permasalahan, menemukan solusi antar lembaga, dan mewadahi setiap aspirasi lembaga di lingkup FTI.",
    "target_audience": "Lembaga yang ada di FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-32",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "Kalender FTI",
    "slug": "kalender-fti",
    "kategori": "Informasi Ormawa",
    "deskripsi": "Penyusunan dan pendataan kegiatan ormawa dalam bentuk kalender bulanan. Kalender ini akan dipublikasikan pada sosial media BEM KM FTI dan berfungsi sebagai media informasi terkait jadwal kegiatan ormawa serta mudah diakses oleh KM FTI.",
    "tanggal": "Awal setiap bulan selama masa kepengurusan",
    "lokasi": "Instagram BEM KM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "Kalender",
      "Agenda",
      "Medsos"
    ],
    "objectives": [
      "Menyediakan informasi jadwal kegiatan ormawa FTI yang terstruktur dan mudah diakses guna meningkatkan keteraturan serta koordinasi antar lembaga."
    ],
    "activity_format": "Melakukan pendataan jadwal proker, follow up pembaruan jadwal bulanan, serta koordinasi potensi bentrokan jadwal kegiatan.",
    "target_audience": "Lembaga di FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-33",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "Graduation Needs",
    "slug": "graduation-needs",
    "kategori": "Layanan Wisuda",
    "deskripsi": "Kegiatan yang dilakukan untuk penyediaan barang berupa pembelian salempang dan medali untuk wisudawan/ti FTI dengan tujuan memudahkan wisudawan/ti mempersiapkan acara wisudanya.",
    "tanggal": "Wisuda II-V selama kepengurusan.",
    "lokasi": "Fakultas Teknologi Informasi",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "Wisuda",
      "Selempang",
      "Medali"
    ],
    "objectives": [
      "Menyediakan kebutuhan wisuda, seperti selempang dan medali untuk wisudawan/ti Fakultas Teknologi Informasi."
    ],
    "activity_format": "Menyediakan selempang dan medali serta penyerahan kepada wisudawan/ti Fakultas Teknologi Informasi.",
    "target_audience": "Wisudawan/ti Fakultas Teknologi Informasi.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-34",
    "dinas_id": "d-internal",
    "dinas_nama": "Dinas Internal",
    "dinas_slug": "internal",
    "nama": "SaMawa",
    "slug": "samawa",
    "kategori": "Kunjungan Internal",
    "deskripsi": "Kegiatan kunjungan BEM KM FTI ke HIMA dan UKMF di lingkungan FTI untuk mengenal struktur organisasi serta program kerja yang dijalankan, sekaligus sebagai sarana menjalin silaturahmi dan mempererat hubungan antar lembaga di FTI.",
    "tanggal": "SaMawa 1: 31 Agustus 2026 | SaMawa 2: 10 September 2026",
    "lokasi": "SaMawa 1: Seminar DSI | SaMawa 2: Ruang G 1.3",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Internal",
      "SaMawa",
      "Hima",
      "UKM"
    ],
    "objectives": [
      "Untuk menjalin silaturahmi antara BEM KM FTI dengan lembaga yang ada di FTI."
    ],
    "activity_format": "Membahas proker masing-masing lembaga, mewadahi aspirasi dan kendala, serta melaksanakan Forum Group Discussion (FGD).",
    "target_audience": "Lembaga yang ada di FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-35",
    "dinas_id": "d-kastrat",
    "dinas_nama": "Dinas Kastrat",
    "dinas_slug": "kastrat",
    "nama": "Diskusi Strategis",
    "slug": "diskusi-strategis",
    "kategori": "Kajian & FGD",
    "deskripsi": "Diskusi Strategis adalah wadah diskusi yang menggunakan metode Focus Group Discussion (FGD) untuk mengawal berbagai isu yang sedang terjadi. Kegiatan ini mencakup diskusi internal melalui BBK (Berpikir Bersama Kastrat), diskusi terbuka bersama warga BEM KM dan Pejabat FTI melalui NOSTALGIA, serta kolaborasi eksternal bersama BEM KM UNAND melalui NOTIS.",
    "tanggal": "April - November 2026",
    "lokasi": "PKM FTI dan PKM UNAND",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Kastrat",
      "FGD",
      "Diskusi",
      "Isu Kampus"
    ],
    "objectives": [
      "Berdiskusi dengan Metode Focus Group Discussion untuk mengawal isu-isu yang terjadi"
    ],
    "activity_format": "Internal: BBK (Berpikir Bersama Kastrat) | Bersama: NOSTALGIA (Nongkrong Bareng Rakyat) | Eksternal: NOTIS (Nongkrong Kritis bersama BEM KM UNAND & Fakultas lain).",
    "target_audience": "BEM KM UNAND, KM FTI, KASTRAT BEM KM FTI dan Masyarakat Umum",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-36",
    "dinas_id": "d-kastrat",
    "dinas_nama": "Dinas Kastrat",
    "dinas_slug": "kastrat",
    "nama": "KPK",
    "slug": "kpk",
    "kategori": "Pengawasan & Artikel",
    "deskripsi": "KPK atau Kertas Putih Kastrat berfokus pada pengawasan penuh dan pemantauan secara real-time terhadap tokoh atau permasalahan penting yang memiliki indikasi untuk masuk dalam daftar putih Kastrat. Hasil dari kegiatan ini berupa catatan penting dalam bentuk artikel yang dipublikasikan secara daring melalui Instagram.",
    "tanggal": "Ketika terdapat isu-isu di lingkungan universitas maupun negara",
    "lokasi": "Online Artikel (Linktree & Instagram BEM KM FTI)",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Kastrat",
      "KPK",
      "Kertas Putih",
      "Artikel"
    ],
    "objectives": [
      "Melakukan pengawasan penuh terhadap tokoh/permasalahan yang sedang terjadi secara real time untuk menentukan jalan keluar dari permasalahan tersebut.",
      "Menjadi kunci berkesinambungan untuk pergerakan selanjutnya baik dari kepengurusan kastrat sekarang maupun kepengurusan kastrat selanjutnya."
    ],
    "activity_format": "Memonitoring berbagai tokoh/permasalahan dan membuat catatan penting dalam artikel yang dipublikasikan via Linktree & Instagram BEM KM FTI.",
    "target_audience": "Berbagai tokoh dan isu-isu penting dari lingkup fakultas, universitas, hingga pemerintah pusat.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-37",
    "dinas_id": "d-kastrat",
    "dinas_nama": "Dinas Kastrat",
    "dinas_slug": "kastrat",
    "nama": "Kajian Strategis",
    "slug": "kajian-strategis",
    "kategori": "Propaganda & Podcast",
    "deskripsi": "Kajian Strategis bertujuan untuk menumbuhkan pemahaman dan kepedulian terhadap isu politik serta teknologi informasi di kalangan mahasiswa dan masyarakat umum melalui media digital (KASTHINK & KASTALK).",
    "tanggal": "Selama Periode kepengurusan",
    "lokasi": "Instagram & Media Digital BEM KM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Kastrat",
      "Kasthink",
      "Kastalk",
      "Podcast"
    ],
    "objectives": [
      "Memberikan pemahaman dan kepedulian terhadap isu politik yang ada disekitar maupun di masyarakat yang lebih luas.",
      "Memberikan pemahaman dan kepedulian terhadap isu yang berkaitan dengan teknologi informasi."
    ],
    "activity_format": "KASTHINK: Membuat Kajian dan propaganda isu ke sosial media | KASTALK: Membuat podcast terkait isu terkini.",
    "target_audience": "Mahasiswa dan khalayak umum.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-38",
    "dinas_id": "d-kastrat",
    "dinas_nama": "Dinas Kastrat",
    "dinas_slug": "kastrat",
    "nama": "Kastrat Hypothetica",
    "slug": "kastrat-hypothetica",
    "kategori": "Edukasi Kritis",
    "deskripsi": "Kastrat Hypothetica merupakan program yang menelaah berbagai skenario alternatif dari peristiwa faktual untuk menganalisis dampak yang mungkin terjadi jika isu tersebut mengambil arah yang berbeda.",
    "tanggal": "Selama Periode kepengurusan",
    "lokasi": "Instagram BEM KM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Kastrat",
      "Skenario",
      "Sejarah",
      "Teknologi"
    ],
    "objectives": [
      "Memberikan pemahaman dan kepedulian terhadap peristiwa sejarah Indonesia dan Dunia serta isu politik melalui penelaahan skenario alternatif.",
      "Memberikan pemahaman dan kepedulian terhadap isu teknologi informasi serta dinamika sosial lainnya."
    ],
    "activity_format": "Menyusun kajian strategis skenario alternatif dari peristiwa faktual dan mempublikasikannya melalui media sosial Instagram.",
    "target_audience": "Mahasiswa dan khalayak umum.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-39",
    "dinas_id": "d-kastrat",
    "dinas_nama": "Dinas Kastrat",
    "dinas_slug": "kastrat",
    "nama": "RESTART (Regeneration of Strategic Studies)",
    "slug": "restart",
    "kategori": "Pelatihan Pergerakan",
    "deskripsi": "RESTART adalah kegiatan pelatihan intensif yang bertujuan memicu semangat literasi, sikap kritis, dan kepedulian mahasiswa FTI terhadap isu-isu strategis. Program ini terdiri dari Kastrat Academy dan Sospol Day (Simulasi demo).",
    "tanggal": "September - November",
    "lokasi": "PKM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Kastrat",
      "Restart",
      "Academy",
      "Simulasi Demo"
    ],
    "objectives": [
      "Kegiatan pelatihan intensif yang bertujuan memicu semangat literasi, Sikap kritis, dan peduli terhadap isu strategis kepada KM FTI"
    ],
    "activity_format": "KASTRAT ACADEMY: Pertemuan pembekalan materi Kajian & Aksi | SOSPOL DAY: Simulasi demonstrasi yang baik dan benar.",
    "target_audience": "Mahasiswa FTI dan peserta magang BEM KM FTI (Nexus Muda) 2026 (Wajib).",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-40",
    "dinas_id": "d-kastrat",
    "dinas_nama": "Dinas Kastrat",
    "dinas_slug": "kastrat",
    "nama": "Pergerakan dan Pemberdayaan Perempuan",
    "slug": "women-care",
    "kategori": "Ruang Aman & Gender",
    "deskripsi": "Program ini difokuskan untuk meningkatkan kesadaran terkait isu perempuan sekaligus menciptakan ruang aman yang inklusif di lingkungan FTI. Kegiatannya meliputi Women Care Center, Women’s Corner, dan Women Speak.",
    "tanggal": "Selama periode kepengurusan",
    "lokasi": "Instagram BEM KM FTI UNAND",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Kastrat",
      "Women Care",
      "Gender",
      "Ruang Aman"
    ],
    "objectives": [
      "Mengajak semua perempuan untuk terus maju, inovatif, dan percaya diri, serta meningkatkan kesadaran tentang isu-isu perempuan dan menciptakan ruang aman."
    ],
    "activity_format": "Women Care Center (Tempat pengaduan) | Women's Corner (Kajian/Edukasi Medsos) | Women Speak (Forum terbuka ruang aman).",
    "target_audience": "Perempuan FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-41",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "FTI Spotlight",
    "slug": "fti-spotlight",
    "kategori": "Dokumentasi",
    "deskripsi": "Mendokumentasikan seluruh kegiatan fakultas atau BEM KM FTI yang telah terkoordinasi dengan Dinas Medinkraf, baik acara formal maupun nonformal, dalam bentuk foto dan video, untuk diarsipkan secara rapi.",
    "tanggal": "Selama periode kepengurusan",
    "lokasi": "Menyesuaikan lokasi kegiatan & Google Drive",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "Dokumentasi",
      "Foto",
      "Video"
    ],
    "objectives": [
      "Mengarsipkan seluruh kegiatan BEM KM FTI secara rapi dan terstruktur serta memastikan ketersediaan bahan visual (foto/video) untuk kebutuhan organisasi."
    ],
    "activity_format": "Melakukan pengambilan foto & video pada setiap kegiatan BEM KM FTI dan mengarsipkan ke penyimpanan Google Drive terstruktur.",
    "target_audience": "BEM KM FTI UNAND",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-42",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "Lensa Vismaya",
    "slug": "lensa-vismaya",
    "kategori": "Publikasi Kreatif",
    "deskripsi": "Mempublikasikan informasi terkait kegiatan atau program dari dinas BEM KM FTI melalui konten kreatif berupa foto, video, dan video perkenalan, sekaligus menyajikan rangkuman kegiatan serta membuat buku tahunan pengurus.",
    "tanggal": "Selama periode kepengurusan",
    "lokasi": "Instagram & Media BEM",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "Lensa",
      "Recap",
      "Buku Tahunan"
    ],
    "objectives": [
      "Meningkatkan keterjangkauan informasi BEM KM FTI kepada audiens internal maupun eksternal, serta menyediakan platform informasi yang interaktif."
    ],
    "activity_format": "Mempublikasikan konten kreatif proker, refleksi & evaluasi kegiatan, serta pembuatan buku tahunan pengurus BEM KM FTI.",
    "target_audience": "KM FTI UNAND dan Masyarakat Umum",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-43",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "Visma Creative Studio",
    "slug": "visma-creative-studio",
    "kategori": "Desain Grafis",
    "deskripsi": "Membuat desain visual sebagai sarana komunikasi dan penyebaran informasi kegiatan BEM KM FTI, serta mendukung kebutuhan desain kabinet Vismayakriya selama periode kepengurusan.",
    "tanggal": "Selama periode kepengurusan",
    "lokasi": "Aplikasi Desain",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "Desain",
      "Visual",
      "Branding"
    ],
    "objectives": [
      "Membantu branding BEM KM FTI melalui desain kreatif serta mempermudah penyebaran informasi melalui visual yang menarik."
    ],
    "activity_format": "Membuat desain visual sebagai sarana komunikasi dan penyebaran informasi kegiatan BEM KM FTI.",
    "target_audience": "KM FTI UNAND dan Masyarakat Umum",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-44",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "FTI Active Media",
    "slug": "fti-active-media",
    "kategori": "Manajemen Medsos",
    "deskripsi": "Mengelola platform media informasi milik BEM KM FTI agar dapat menjadi pusat informasi yang interaktif, terstruktur, dan relevan bagi KM FTI serta lembaga internal fakultas.",
    "tanggal": "Selama periode kepengurusan",
    "lokasi": "Akun Instagram & YouTube BEM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "Medsos",
      "Instagram",
      "YouTube"
    ],
    "objectives": [
      "Menjadikan media sosial BEM KM FTI sebagai pusat informasi terpercaya serta meningkatkan engagement dengan KM FTI melalui konten yang menarik."
    ],
    "activity_format": "Mengelola Instagram & YouTube BEM FTI, mengunggah berbagai konten publikasi, serta pembaruan story dan peninjauan pesan.",
    "target_audience": "KM FTI UNAND dan Masyarakat Umum",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-45",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "FTI Media Connect",
    "slug": "fti-media-connect",
    "kategori": "Jejaring Media",
    "deskripsi": "Melakukan kunjungan dan menjalin kolaborasi publikasi dengan Dinas/Kementerian Media dari BEM fakultas lain untuk memperluas jejaring informasi BEM KM FTI.",
    "tanggal": "Minimal 1 kali dalam kepengurusan",
    "lokasi": "Offline / Zoom Meeting",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "Connect",
      "Kolaborasi",
      "Kominfo"
    ],
    "objectives": [
      "Meningkatkan eksposur BEM KM FTI di media luar kampus dan menjalin relasi dengan media sebagai mitra strategis dalam penyebaran berita."
    ],
    "activity_format": "Melakukan kunjungan dan kolaborasi dengan media fakultas lain untuk memperluas jejaring informasi.",
    "target_audience": "Kominfo dari BEM",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-46",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "VisID",
    "slug": "visid",
    "kategori": "Identitas Visual Pengurus",
    "deskripsi": "Melakukan pengadaan identitas visual resmi pengurus BEM KM FTI Kabinet Vismayakriya. Mulai dari proses perancangan desain baju kerja, ID card, dan lanyard, hingga pencarian vendor konveksi dan pendataan pengurus.",
    "tanggal": "Awal periode kepengurusan BEM KM FTI Kabinet Vismayakriya.",
    "lokasi": "Aplikasi Desain",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "VisID",
      "Baker",
      "ID Card"
    ],
    "objectives": [
      "Pendistribusian baju kerja dan ID card kepada seluruh pengurus BEM KM FTI Kabinet Vismayakriya sebagai identitas resmi selama periode kepengurusan 2025/2026."
    ],
    "activity_format": "Membuat desain baju kerja, ID card, lanyard, memilih vendor/konveksi, pendataan pengurus, dan pembagian atribut.",
    "target_audience": "Pengurus BEM KM FTI periode 2025/2026 Kabinet Vismayakriya.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-47",
    "dinas_id": "d-medinkraf",
    "dinas_nama": "Dinas Medinkraf",
    "dinas_slug": "medinkraf",
    "nama": "Merchandise",
    "slug": "merchandise",
    "kategori": "Produk Kreatif",
    "deskripsi": "Membuat desain serta menyediakan merchandise berupa gelang, stiker, gantungan kunci, pin, tumblr, gift box, dan lainnya.",
    "tanggal": "Selama periode kepengurusan",
    "lokasi": "Aplikasi Desain dan Fakultas Teknologi Informasi",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Medinkraf",
      "Merch",
      "Stiker",
      "Souvenir"
    ],
    "objectives": [
      "Menyediakan merchandise dengan desain yang kreatif serta bernilai jual dan menemukan vendor yang sesuai dengan kualitas dan anggaran yang tersedia."
    ],
    "activity_format": "Membuat desain merchandise serta mencari vendor untuk melakukan pemesanan merchandise.",
    "target_audience": "KM FTI UNAND",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-48",
    "dinas_id": "d-psdm",
    "dinas_nama": "Dinas PSDM",
    "dinas_slug": "psdm",
    "nama": "Vismuda (Vismaya Muda)",
    "slug": "vismuda",
    "kategori": "Kaderisasi & Magang",
    "deskripsi": "Sekolah kepemimpinan untuk mahasiswa baru FTI agar bisa merasakan kehidupan berorganisasi di BEM KM FTI, dimana didalamnya terdapat serangkaian kegiatan: Pemberian materi, Simulasi, FGD serta magang di dinas masing-masing.",
    "tanggal": "September - November 2026",
    "lokasi": "Universitas Andalas",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "PSDM",
      "VisMud",
      "Magang",
      "Kaderisasi"
    ],
    "objectives": [
      "Membentuk mahasiswa baru FTI yang memiliki jiwa kepemimpinan dan integritas.",
      "Menciptakan generasi penerus di kepengurusan BEM KM FTI berikutnya."
    ],
    "activity_format": "Open Recruitment VisMud, seleksi & penempatan dinas, materi kepemimpinan, pengerjaan Vis book & tugas besar dinas, proker pengabdian global VisMud, dan wisuda VisMud.",
    "target_audience": "Mahasiswa/i baru FTI Angkatan 2026",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-49",
    "dinas_id": "d-psdm",
    "dinas_nama": "Dinas PSDM",
    "dinas_slug": "psdm",
    "nama": "LKMM-TD FTI 2026",
    "slug": "lkmm-td-fti-2026",
    "kategori": "Pelatihan Kepemimpinan",
    "deskripsi": "Merupakan sebuah kegiatan untuk memberikan pembekalan dalam memahami prinsip-prinsip berorganisasi dan kepemimpinan, serta terampil dalam menyelenggarakan kegiatan kemahasiswaan secara sistematis.",
    "tanggal": "Pembentukan Panitia: April–Mei 2026 | Pelaksanaan: September 2026",
    "lokasi": "Universitas Andalas",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "PSDM",
      "LKMMTD",
      "Manajerial",
      "Kepemimpinan"
    ],
    "objectives": [
      "Memberikan pengetahuan dan menumbuhkan bibit kepemimpinan kepada KM FTI 2026.",
      "Melatih jiwa kepemimpinan dan softskill berorganisasi."
    ],
    "activity_format": "Pembentukan panitia, koordinasi rutin, pengawasan kegiatan LKMM-TD oleh kepanitiaan angkatan 2025, dan implementasi panduan kaderisasi BEM KM UNAND.",
    "target_audience": "Mahasiswa/i baru FTI Angkatan 2026",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-50",
    "dinas_id": "d-psdm",
    "dinas_nama": "Dinas PSDM",
    "dinas_slug": "psdm",
    "nama": "VisEdu (Vismaya Education) (COLLAB)",
    "slug": "visedu",
    "kategori": "Kolaborasi Karir & Beasiswa",
    "deskripsi": "Vismaya Education (VisEdu) adalah program pengembangan kapasitas strategis yang dirancang melalui integrasi fungsi tiga dinas: PSDM, Adkesma, dan Eksternal berbentuk rangkaian pelatihan intensif persiapan karir industri dan studi pasca-sarjana (S2).",
    "tanggal": "September-Oktober 2026",
    "lokasi": "Universitas Andalas",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "PSDM",
      "VisEdu",
      "Karir",
      "Beasiswa",
      "Collab"
    ],
    "objectives": [
      "Akselerasi Kompetensi: Pelatihan teknis/non-teknis persiapan kompetisi.",
      "Bridging Industry-Academic & Penyaluran data beasiswa Adkesma dan jejaring industri Eksternal."
    ],
    "activity_format": "Pembentukan tim kerja 3 dinas, rapat koordinasi jobdesk, penyelenggaraan pelatihan & simulasi interaktif bersama pakar, serta evaluasi bersama.",
    "target_audience": "Seluruh warga KM FTI Universitas Andalas",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-51",
    "dinas_id": "d-psdm",
    "dinas_nama": "Dinas PSDM",
    "dinas_slug": "psdm",
    "nama": "FTI AA (FTI Achievement Award)",
    "slug": "fti-aa",
    "kategori": "Apresiasi Prestasi",
    "deskripsi": "Program penghargaan kepada mahasiswa FTI yang telah meraih prestasi, berupa pemberian sertifikat, hadiah, dan apresiasi publik melalui media sosial BEM KM FTI UNAND kepada 5 pemenang dari 5 kategori.",
    "tanggal": "Pendataan: Sept 2026 | Seleksi: Okt 2026 | Pengumuman: Okt 2026 (Dies Natalis)",
    "lokasi": "Online (via Instagram BEM KM FTI UNAND & pemberian langsung)",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "PSDM",
      "FTIAA",
      "Award",
      "Prestasi"
    ],
    "objectives": [
      "Memberikan pengakuan resmi atas usaha dan prestasi mahasiswa FTI dalam bidang akademik, penelitian, kompetisi, dan inovasi.",
      "Menciptakan lingkungan akademik yang kompetitif dan inspiratif."
    ],
    "activity_format": "Pendataan prestasi mahasiswa FTI, penilaian & seleksi oleh PSDM, pemberian sertifikat & hadiah, serta pembuatan apresiasi post di Instagram.",
    "target_audience": "Seluruh KM FTI yang memiliki prestasi, baik individu maupun tim.",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-52",
    "dinas_id": "d-psdm",
    "dinas_nama": "Dinas PSDM",
    "dinas_slug": "psdm",
    "nama": "BAK (Bintang Aktivis Kampus)",
    "slug": "bak",
    "kategori": "Apresiasi Wisuda",
    "deskripsi": "Pemberian penghargaan kepada mahasiswa yang telah mengabdikan diri di bidang organisasi kampus melalui seleksi nama-nama calon bintang aktivis berdasarkan azas keterwakilan dari individu mahasiswa ataupun UKM.",
    "tanggal": "Pada setiap periode wisuda FTI tahun 2026",
    "lokasi": "Universitas Andalas",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "PSDM",
      "BAK",
      "Bintang Aktivis",
      "Wisuda"
    ],
    "objectives": [
      "Memberikan penghargaan kepada para wisudawan/wisudawati yang aktif di organisasi dan/atau berprestasi.",
      "Memotivasi KM FTI untuk aktif berorganisasi dan berprestasi."
    ],
    "activity_format": "Pendataan Bintang Aktivis Kampus FTI setiap periode wisuda dan pengunggahan BAK post pada Instagram BEM KM FTI UNAND.",
    "target_audience": "Seluruh Wisudawan/wisudawati FTI UNAND",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-53",
    "dinas_id": "d-ristek",
    "dinas_nama": "Dinas Ristek",
    "dinas_slug": "ristek",
    "nama": "FOSI",
    "slug": "fosi",
    "kategori": "Inovasi Software",
    "deskripsi": "FTI Open Source Initiative (FOSI) adalah sebuah gerakan kolaborasi digital di internal BEM KM FTI yang bertujuan untuk membangun berbagai sistem atau aplikasi sederhana untuk mempermudah pekerjaan setiap dinas.",
    "tanggal": "Bulan Mei – November",
    "lokasi": "Github",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Ristek",
      "FOSI",
      "OpenSource",
      "GitHub"
    ],
    "objectives": [
      "Melalui wadah ini, seluruh pengurus BEM bisa belajar cara bekerja sama secara daring dalam satu proyek yang sama, sehingga hasil kerja tiap dinas/biro menjadi lebih rapi dan transparan."
    ],
    "activity_format": "Sosialisasi poster FOSI, konsultasi ide proyek digital tiap dinas, eksekusi kolaborasi tim via GitHub, pembuatan file README panduan, penilaian praktisi ahli, dan awarding proyek terbaik.",
    "target_audience": "Pengurus  BEM KM FTI",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-54",
    "dinas_id": "d-ristek",
    "dinas_nama": "Dinas Ristek",
    "dinas_slug": "ristek",
    "nama": "IT Development",
    "slug": "it-development",
    "kategori": "Pengembangan Website",
    "deskripsi": "Pengembangan dan pengelolaan website resmi BEM KM FTI sebagai pusat informasi digital yang informatif dan mudah diakses oleh mahasiswa. Website ini akan menjadi media utama dalam menyampaikan informasi kegiatan dan transparansi kinerja.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Portal Web BEM KM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Ristek",
      "Website",
      "Portal",
      "Digitalisasi"
    ],
    "objectives": [
      "Meningkatkan transparansi dan publikasi kegiatan BEM KM FTI.",
      "Mendukung digitalisasi dan meningkatkan citra profesional BEM KM FTI."
    ],
    "activity_format": "Pengembangan web bertahap (UI/UX, frontend/backend, keamanan) dan pengelolaan isi serta performa website secara berkala.",
    "target_audience": "Pengurus BEM & Mahasiswa",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-55",
    "dinas_id": "d-ristek",
    "dinas_nama": "Dinas Ristek",
    "dinas_slug": "ristek",
    "nama": "IT Competition Hub",
    "slug": "it-competition-hub",
    "kategori": "Pusat Info Lomba",
    "deskripsi": "IT Competition Hub merupakan program kerja yang berfokus pada penyampaian informasi mengenai berbagai lomba di bidang teknologi informasi kepada mahasiswa FTI (Programming, Hackathon, UI/UX, Data Science, Cyber Security, Web/Mobile App).",
    "tanggal": "Selama kepengurusan",
    "lokasi": "Instagram BEM KM FTI",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Ristek",
      "Lomba",
      "IT",
      "Kompetisi"
    ],
    "objectives": [
      "Memberikan informasi lomba IT yang cepat, akurat, dan terpercaya kepada mahasiswa FTI.",
      "Meningkatkan minat, partisipasi, dan prestasi mahasiswa FTI dalam kompetisi IT."
    ],
    "activity_format": "Monitoring & pencarian info lomba IT, validasi keakuratan timeline & persyaratan, serta publikasi poster di Instagram BEM KM FTI.",
    "target_audience": "Seluruh mahasiswa Fakultas Teknologi Informasi (FTI)",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-56",
    "dinas_id": "d-ristek",
    "dinas_nama": "Dinas Ristek",
    "dinas_slug": "ristek",
    "nama": "HACKTHON",
    "slug": "hackthon",
    "kategori": "Kompetisi Coding",
    "deskripsi": "Sebuah acara atau kompetisi yang melibatkan para programmer, pengembang perangkat lunak, desainer, dan individu lain yang memiliki keahlian terkait teknologi untuk bekerja sama dalam tim.",
    "tanggal": "Menyesuaikan Dies Natalis",
    "lokasi": "Colab dengan FIRETACH",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Ristek",
      "Hackathon",
      "Coding",
      "Developer"
    ],
    "objectives": [
      "Meningkatkan kemampuan peserta terutama mahasiswa FTI UNAND dalam pengembangan teknologi.",
      "Memotivasi mahasiswa FTI UNAND untuk aktif berpartisipasi dalam pengembangan riset dan teknologi."
    ],
    "activity_format": "Acara atau kompetisi di bidang IT untuk mengembangkan kemampuan mahasiswa.",
    "target_audience": "KM FTI & Luar FTI Tingkat Mahasiswa",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-57",
    "dinas_id": "d-ristek",
    "dinas_nama": "Dinas Ristek",
    "dinas_slug": "ristek",
    "nama": "Techcorner",
    "slug": "techcorner",
    "kategori": "Edukasi & Riset IT",
    "deskripsi": "Techcorner hadir sebagai program kerja publikasi riset populer yang mengulas isu teknologi terkini secara kritis, informatif, dan bertanggung jawab dalam bentuk konten instagram.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Instagram BEM KM FTI, Instagram Ristek",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Ristek",
      "Techcorner",
      "Riset",
      "Konten IT"
    ],
    "objectives": [
      "Menyediakan sumber informasi yang relevan dan terpercaya bagi KM FTI.",
      "Meningkatkan budaya literasi riset dan berpikir kritis terhadap perkembangan teknologi."
    ],
    "activity_format": "Pencarian isu teknologi terkini, pengolahan riset menjadi konten ringan (infografis/video pendek), dan publikasi di Instagram BEM KM FTI.",
    "target_audience": "Seluruh Mahasiswa FTI,  Masyarakat Umum",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-58",
    "dinas_id": "d-ristek",
    "dinas_nama": "Dinas Ristek",
    "dinas_slug": "ristek",
    "nama": "Codevora",
    "slug": "codevora",
    "kategori": "Workshop Web Dev",
    "deskripsi": "Codevora adalah program kerja dari Dinas Ristek yang bertujuan untuk memberikan wadah bagi mahasiswa FTI dalam mempelajari proses pengembangan web secara langsung melalui kegiatan praktik (HTML, CSS, JavaScript).",
    "tanggal": "Selama Kepengurusan, 4 kali pertemuan",
    "lokasi": "Lab, Gedung Perkuliahan",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Ristek",
      "Codevora",
      "Workshop",
      "HTML",
      "CSS",
      "JS"
    ],
    "objectives": [
      "Meningkatkan pemahaman dan keterampilan mahasiswa FTI dalam proses pembuatan website sederhana secara praktis.",
      "Memberikan pengalaman langsung dalam development web dari perancangan hingga implementasi."
    ],
    "activity_format": "Workshop Web Development, Hands-on Practice (Praktik langsung), Mini Project Website, Mentoring Session, dan Presentasi Demo Project.",
    "target_audience": "Seluruh mahasiswa Fakultas Teknologi Informasi (FTI)",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-59",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "FTI Sosial Aid",
    "slug": "fti-sosial-aid",
    "kategori": "Aksi Kemanusiaan",
    "deskripsi": "FTI Social Aid adalah program kerja yang bertujuan meningkatkan kepedulian sosial mahasiswa FTI dalam merespons duka dan musibah, serta menjadi wadah untuk saling membantu dan berempati.",
    "tanggal": "Selama Kepengurusan | Jumat Berkah: 12 Juni, 21 Agustus, 2 Oktober 2026",
    "lokasi": "Menyesuaikan",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "Donasi",
      "Jumat Berkah",
      "Sosial"
    ],
    "objectives": [
      "Meningkatkan kepedulian dan empati mahasiswa FTI melalui penggalangan serta penyaluran bantuan kepada pihak yang membutuhkan."
    ],
    "activity_format": "Kegiatan meliputi aksi berbagi melalui Jumat Berkah, serta penggalangan dan penyaluran donasi untuk membantu pihak yang mengalami musibah.",
    "target_audience": "KM FTI yang kemalangan dan masyarakat yang membutuhkan",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-60",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "RABA FTI",
    "slug": "raba-fti",
    "kategori": "Sosial Ramadhan",
    "deskripsi": "Ramadhan Berbagi Asa merupakan program sosial yang dilaksanakan pada bulan Ramadhan sebagai bentuk kepedulian mahasiswa FTI melalui penyaluran bantuan kepada masyarakat.",
    "tanggal": "Rabu, 11 Maret 2026",
    "lokasi": "Simpang Lampu Merah Masjid Raya Sumbar",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "RABA",
      "Ramadhan",
      "Takjil"
    ],
    "objectives": [
      "Menumbuhkan kepedulian dan semangat berbagi mahasiswa FTI di bulan Ramadhan melalui pemberian takjil kepada masyarakat."
    ],
    "activity_format": "Kegiatan yang dilaksanakan di bulan Ramadhan melalui pembagian takjil kepada masyarakat sebagai bentuk kepedulian dan kontribusi nyata.",
    "target_audience": "Masyarakat Umum",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-61",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "ON THIS DAY",
    "slug": "on-this-day",
    "kategori": "Awareness Media",
    "deskripsi": "Meningkatkan kesadaran mahasiswa terhadap isu sosial dan lingkungan melalui konten edukatif di media sosial BEM KM FTI, sehingga menumbuhkan kepedulian dan kepekaan terhadap lingkungan sekitar.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Instagram",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "Hari Besar",
      "Lingkungan",
      "Edukasi"
    ],
    "objectives": [
      "Meningkatkan kesadaran mahasiswa terhadap isu sosial dan lingkungan melalui penyebaran konten edukatif."
    ],
    "activity_format": "Pembuatan konten informatif singkat mengenai hari-hari besar serta isu sosial dan lingkungan yang relevan.",
    "target_audience": "KM FTI dan Masyarakat Umum",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-62",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "Social Connect",
    "slug": "social-connect",
    "kategori": "Jejaring Sosmas",
    "deskripsi": "Program ini menjadi penghubung Sosmasling FTI dengan pihak internal dan eksternal untuk memperluas kerja sama serta memperkuat peran BEM dalam kontribusi sosial.",
    "tanggal": "Selama Kepengurusan",
    "lokasi": "Sumatera Barat",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "Connect",
      "Kolaborasi",
      "Komunitas"
    ],
    "objectives": [
      "Memperluas jaringan kerja sama serta memperkuat relasi BEM KM FTI dengan pihak internal dan eksternal."
    ],
    "activity_format": "Kegiatannya berupa kolaborasi dengan BEM KM Sosmas Fakultas di dalam maupun luar UNAND serta kunjungan ke dinas sosmas lain.",
    "target_audience": "Lembaga, Komunitas, dan orang berpengalaman di bidang sosial",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-63",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "Sosgreen FTI",
    "slug": "sosgreen-fti",
    "kategori": "Aksi Lingkungan",
    "deskripsi": "Program yang berfokus pada kepedulian dan aksi nyata dalam pelestarian lingkungan, dengan tujuan meningkatkan kesadaran mahasiswa dan masyarakat untuk menjaga kebersihan serta keberlanjutan lingkungan.",
    "tanggal": "30 Mei 2026",
    "lokasi": "Pasia Nan Tigo",
    "status": "Terlaksana",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "Mangrove",
      "Bersih Pantai",
      "Lingkungan"
    ],
    "objectives": [
      "Meningkatkan kepedulian dan partisipasi mahasiswa dalam menjaga serta melestarikan lingkungan."
    ],
    "activity_format": "Bentuk aksi berupa kegiatan bersih-bersih pantai dan penanaman bibit mangrove di kawasan pantai.",
    "target_audience": "Lingkungan Sekitar",
    "is_featured": true,
    "is_published": true
  },
  {
    "id": "p-64",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "FTI Lenca",
    "slug": "fti-lenca",
    "kategori": "Pengabdian Pendidikan",
    "deskripsi": "Program kerja di bidang pendidikan, khususnya teknologi, yang berfokus pada pengajaran anak SD untuk meningkatkan minat belajar, pemahaman dasar, serta membangun karakter melalui pembelajaran yang interaktif.",
    "tanggal": "Akhir Agustus s/d Awal September",
    "lokasi": "SDN 04 Pasar Ambacang",
    "status": "Berjalan",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "Lenca",
      "Pendidikan",
      "SD"
    ],
    "objectives": [
      "Meningkatkan minat belajar dan pemahaman dasar teknologi pada siswa SD melalui pembelajaran interaktif."
    ],
    "activity_format": "Kegiatan dilaksanakan selama 3 hari melalui penyampaian materi interaktif, permainan edukatif, dan praktik sederhana.",
    "target_audience": "Anak-anak kelompok belajar atau Sekolah Dasar",
    "is_featured": false,
    "is_published": true
  },
  {
    "id": "p-65",
    "dinas_id": "d-sosmasling",
    "dinas_nama": "Dinas Sosmasling",
    "dinas_slug": "sosmasling",
    "nama": "Bina Desa",
    "slug": "bina-desa",
    "kategori": "Pemberdayaan Desa",
    "deskripsi": "Program ini direncanakan sebagai salah satu perwujudan Tri Dharma perguruan tinggi, yaitu pengabdian kepada masyarakat. Program berfokus pada bidang IT, Pendidikan dan Pemberdayaan Masyarakat.",
    "tanggal": "7-8, 14-15, 21-22, 28-29 November 2026",
    "lokasi": "Kelurahan Bukit Gado Gado",
    "status": "Akan Datang",
    "dokumentasi_url": "",
    "tags": [
      "Sosmasling",
      "Bina Desa",
      "Pengabdian",
      "IT Desa"
    ],
    "objectives": [
      "Mendorong kontribusi nyata mahasiswa dalam pengembangan dan pemberdayaan masyarakat desa secara berkelanjutan."
    ],
    "activity_format": "Minggu 1: Perkenalan & materi IT ke sekolah alam | Minggu 2: Eksplorasi wisata Bukit Gado-Gado | Minggu 3: Gotong royong kebersihan | Minggu 4: Workshop & Penutupan.",
    "target_audience": "Lembaga, Komunitas, dan orang berpengalaman di bidang sosial.",
    "is_featured": true,
    "is_published": true
  }
];

export const FALLBACK_GALLERY: PublicGalleryAlbum[] = [
  {
    id: "g-1",
    dinas_id: null,
    judul: "Pelantikan & Foto Bersama Kabinet Vismayakriya",
    slug: "pelantikan-vismayakriya",
    deskripsi: "Dokumentasi resmi pelantikan dan kebersamaan seluruh pengurus Kabinet Vismayakriya.",
    cover_url: "/vismayakriya/dinasvismayakriya/kegiatan/foto-bersama.webp",
    tanggal: "2026-03-15",
    is_published: true,
    photos: [
      {
        id: "gp-1",
        image_url: "/vismayakriya/dinasvismayakriya/kegiatan/foto-bersama.webp",
        caption: "Foto bersama seluruh pengurus Kabinet Vismayakriya",
        urutan: 1,
      },
      {
        id: "gp-2",
        image_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release AUDKES.webp",
        caption: "Press Release Biro Audkes",
        urutan: 2,
      },
      {
        id: "gp-3",
        image_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release ADKESMA.webp",
        caption: "Press Release Dinas Adkesma",
        urutan: 3,
      },
    ],
  },
  {
    id: "g-2",
    dinas_id: "d-internal",
    judul: "Press Release Dinas & Biro 2026",
    slug: "press-release-dinas-2026",
    deskripsi: "Rangkaian dokumentasi perkenalan resmi seluruh dinas dan biro Kabinet Vismayakriya.",
    cover_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release INTERNAL.webp",
    tanggal: "2026-04-01",
    is_published: true,
    photos: [
      {
        id: "gp-4",
        image_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release INTERNAL.webp",
        caption: "Dinas Hubungan Internal",
        urutan: 1,
      },
      {
        id: "gp-5",
        image_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release RISTEK.webp",
        caption: "Dinas Riset & Teknologi",
        urutan: 2,
      },
      {
        id: "gp-6",
        image_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release KASTRAT.webp",
        caption: "Dinas Kajian & Aksi Strategis",
        urutan: 3,
      },
    ],
  },
];

export const FALLBACK_EVENTS: PublicEvent[] = [
  {
    id: "ev-1",
    kabinet_id: VISMAYAKRIYA_KABINET_ID,
    judul: "Advotalk Mahasiswa FTI",
    deskripsi: "Forum dialog terbuka antara mahasiswa FTI dengan pimpinan fakultas terkait akademik dan fasilitas.",
    mulai: "2026-12-12T09:00:00+07:00",
    selesai: "2026-12-12T12:00:00+07:00",
    lokasi: "Aula Dekanat FTI UNAND",
    kategori: "Kegiatan BEM",
    dinas_id: "d-adkesma",
    dinas_nama: "Adkesma",
    link: "",
    visibility: "Publik",
    status: "Published",
  },
  {
    id: "ev-2",
    kabinet_id: VISMAYAKRIYA_KABINET_ID,
    judul: "Ujian Akhir Semester Ganjil",
    deskripsi: "Pelaksanaan Ujian Akhir Semester (UAS) Ganjil Tahun Akademik 2026/2027 Fakultas Teknologi Informasi.",
    mulai: "2026-12-15T08:00:00+07:00",
    selesai: "2026-12-23T17:00:00+07:00",
    lokasi: "Gedung Kuliah FTI UNAND",
    kategori: "Akademik",
    dinas_id: null,
    dinas_nama: "Akademik FTI",
    link: "",
    visibility: "Publik",
    status: "Published",
  },
  {
    id: "ev-3",
    kabinet_id: VISMAYAKRIYA_KABINET_ID,
    judul: "FTI CUP & Sport Day",
    deskripsi: "Turnamen olahraga antar jurusan dan angkatan di lingkungan FTI UNAND.",
    mulai: "2026-12-20T08:00:00+07:00",
    selesai: "2026-12-20T17:00:00+07:00",
    lokasi: "Lapangan Olahraga UNAND",
    kategori: "Kegiatan BEM",
    dinas_id: "d-kso",
    dinas_nama: "KSO",
    link: "",
    visibility: "Publik",
    status: "Published",
  },
];

export const FALLBACK_FILOSOFI: PublicFilosofi[] = [
  {
    id: "fil-1",
    judul: "Bentuk Api",
    isi: "Api melambangkan semangat, energi, dan tekad Kabinet Vismayakriya yang terus menyala. Api juga menjadi simbol transformasi dan perubahan positif, dengan harapan mampu menyalakan ide, menggerakkan mahasiswa, dan menghasilkan karya yang berdampak.",
    sort_order: 1,
  },
  {
    id: "fil-2",
    judul: "4 Lapisan Api",
    isi: "Empat lapis api melambangkan Visi, Inovasi, Kolaborasi, dan Eksekusi sebagai tahapan gerakan Kabinet Vismayakriya dalam mewujudkan perubahan yang progresif, solid, dan berdampak.",
    sort_order: 2,
  },
  {
    id: "fil-3",
    judul: "5 Bintang (Spark)",
    isi: "Lima bintang melambangkan tiga jurusan dan dua UKMF sebagai elemen utama FTI. Kelimanya mencerminkan semangat Kabinet Vismayakriya untuk merangkul seluruh elemen FTI dalam gerakan yang solid, kolaboratif, dan berdampak.",
    sort_order: 3,
  },
  {
    id: "fil-4",
    judul: "Warna",
    isi: "Warna biru melambangkan kepercayaan, profesionalisme, intelektualitas, dan kepemimpinan. Sebagai identitas FTI, biru juga merepresentasikan teknologi, inovasi, serta proses pertumbuhan menuju karya dan dampak nyata.",
    sort_order: 4,
  },
];

export const FALLBACK_ORGANISASI: PublicOrganisasi[] = [
  {
    id: "org-hmif",
    slug: "hmif",
    tipe: "Himpunan",
    nama: "HMIF UNAND",
    nama_lengkap: "Himpunan Mahasiswa Informatika",
    departemen: "Departemen Informatika (S1 Teknik Informatika)",
    deskripsi:
      "Lembaga eksekutif mahasiswa tingkat jurusan yang menaungi seluruh mahasiswa Departemen Informatika FTI UNAND. Berfokus pada pengembangan nalar komputasi, keahlian rekayasa perangkat lunak, riset kecerdasan buatan, dan solidaritas keluarga besar HMIF.",
    logo_url: "/vismayakriya/himpunan/hmif.webp",
    visi: "Mewujudkan HMIF sebagai himpunan mahasiswa yang solutif, unggul di bidang teknologi informasi, berorientasi riset, dan menjunjung tinggi nilai kekeluargaan.",
    misi: [
      "Mengakselerasi pembinaan keahlian koding dan persiapan karir software engineering bagi mahasiswa Informatika.",
      "Menyelenggarakan ruang kebersamaan dan konsolidasi aktif antar-angkatan mahasiswa Informatika.",
      "Menjadi jembatan komunikasi yang responsif antara mahasiswa dengan dekanat & departemen.",
    ],
    instagram_url: "https://instagram.com/hmifunand",
    linkedin_url: "",
    sort_order: 1,
    is_published: true,
  },
  {
    id: "org-hmsi",
    slug: "hmsi",
    tipe: "Himpunan",
    nama: "HMSI UNAND",
    nama_lengkap: "Himpunan Mahasiswa Sistem Informasi",
    departemen: "Departemen Sistem Informasi (S1 Sistem Informasi)",
    deskripsi:
      "Organisasi kemahasiswaan jurusan yang mewadahi mahasiswa Sistem Informasi. Menjadi katalisator pengembangan kompetensi arsitektur bisnis digital, manajemen proyek IT, analisis data, serta tata kelola teknologi informasi.",
    logo_url: "/vismayakriya/himpunan/hmsi.webp",
    visi: "Mewujudkan HMSI yang inovatif, profesional, berintegritas tinggi, dan berdaya saing global dalam integrasi bisnis dan teknologi.",
    misi: [
      "Meningkatkan kapasitas mahasiswa dalam analisis bisnis, UI/UX design, dan manajemen produk IT.",
      "Membangun sinergi kolaboratif bersama alumni Sistem Informasi di dunia industri.",
      "Menyediakan wadah penampung aspirasi serta pendampingan akademik mahasiswa Sistem Informasi.",
    ],
    instagram_url: "https://instagram.com/hmsiunand",
    linkedin_url: "",
    sort_order: 2,
    is_published: true,
  },
  {
    id: "org-himatekom",
    slug: "himatekom",
    tipe: "Himpunan",
    nama: "HIMATEKOM UNAND",
    nama_lengkap: "Himpunan Mahasiswa Teknik Komputer",
    departemen: "Departemen Teknik Komputer (S1 Teknik Komputer)",
    deskripsi:
      "Himpunan mahasiswa yang menaungi civitas akademika Teknik Komputer. Berfokus pada penguasaan sistem terbenam (embedded systems), Internet of Things (IoT), jaringan komputer, keamanan siber, dan robotika.",
    logo_url: "/vismayakriya/himpunan/himatekom.webp",
    visi: "Menjadikan HIMATEKOM sebagai wadah pembentukan teknokrat muda yang solutif di bidang perangkat keras dan sistem jaringan komputer.",
    misi: [
      "Menyelenggarakan workshop dan riset terapan di bidang IoT, Robotika, dan Cybersecurity.",
      "Mempererat rasa persaudaraan dan jiwa kebersamaan mahasiswa Teknik Komputer.",
      "Mendorong partisipasi mahasiswa dalam ajang kompetisi teknologi nasional dan internasional.",
    ],
    instagram_url: "https://instagram.com/himatekomunand",
    linkedin_url: "",
    sort_order: 3,
    is_published: true,
  },
  {
    id: "org-dpm",
    slug: "dpm",
    tipe: "UKM",
    nama: "DPM FTI UNAND",
    nama_lengkap: "Dewan Perwakilan Mahasiswa FTI",
    departemen: "Lembaga Legislatif & Pengawasan Mahasiswa FTI",
    deskripsi:
      "Lembaga tinggi kemahasiswaan di tingkat fakultas yang menjalankan fungsi perancangan undang-undang (legislasi), pengawasan kinerja BEM KM FTI, serta penganggaran dan penyaluran aspirasi resmi mahasiswa FTI.",
    logo_url: "/vismayakriya/ukm/dpm.webp",
    visi: "Mewujudkan DPM FTI yang independen, responsif, akuntabel, dan berwibawa dalam mengawal keadilan dan aspirasi KM FTI.",
    misi: [
      "Merumuskan dan memperbarui regulasi kelembagaan kemahasiswaan FTI yang relevan.",
      "Mengawasi pelaksanaan anggaran dan program kerja BEM KM FTI secara obyektif.",
      "Menjadi kanal penyaluran aspirasi hukum dan kelembagaan bagi mahasiswa.",
    ],
    instagram_url: "https://instagram.com/dpmftiunand",
    linkedin_url: "",
    sort_order: 4,
    is_published: true,
  },
  {
    id: "org-fsi",
    slug: "fsi",
    tipe: "UKM",
    nama: "FSI FTI UNAND",
    nama_lengkap: "Forum Studi Islam FTI",
    departemen: "Unit Kegiatan Kerohanian Islam FTI",
    deskripsi:
      "Lembaga dakwah kampus di tingkat fakultas yang bergerak dalam pembinaan karakter spiritual, pembentukan moral keislaman, kajian keilmuan Islam, serta kegiatan sosial kemanusiaan bagi mahasiswa FTI.",
    logo_url: "/vismayakriya/ukm/fsi.webp",
    visi: "Menjadi pusat pembinaan karakter Islami yang menyeimbangkan kecerdasan intelektual teknologi dan spiritualitas.",
    misi: [
      "Menyelenggarakan kajian keislaman rutin yang relevan dengan tantangan etika teknologi modern.",
      "Membina nilai-nilai persaudaraan ukhuwah islamiyah di lingkungan fakultas.",
      "Melaksanakan aksi bakti sosial dan kemanusiaan berbasis nilai kepedulian Islam.",
    ],
    instagram_url: "https://instagram.com/fsiftiunand",
    linkedin_url: "",
    sort_order: 5,
    is_published: true,
  },
  {
    id: "org-tectona",
    slug: "tectona",
    tipe: "UKM",
    nama: "TECTONA FTI",
    nama_lengkap: "Tectona FTI UNAND",
    departemen: "Unit Kegiatan Pecinta Alam & Kebencanaan",
    deskripsi:
      "Organisasi pecinta alam mahasiswa FTI yang berfokus pada kegiatan petualangan alam bebas, pendidikan konservasi lingkungan, serta pelatihan respon cepat penanggulangan bencana alam.",
    logo_url: "/vismayakriya/ukm/tectona.webp",
    visi: "Membentuk pribadi mahasiswa pecinta alam yang tangguh, peduli kelestarian lingkungan, dan siap dalam kemanusiaan.",
    misi: [
      "Mengadakan pendidikan dan latihan dasar kepecintaalaman bagi fungsionaris.",
      "Mengkampanyekan konservasi lingkungan dan pengurangan jejak karbon kampus.",
      "Terjun langsung dalam aksi tanggap darurat dan pencarian pertolongan (SAR) saat terjadi bencana.",
    ],
    instagram_url: "https://instagram.com/tectonaftiunand",
    linkedin_url: "",
    sort_order: 6,
    is_published: true,
  },
];

export const FALLBACK_DINAS_PHOTOS: PublicDinasPhoto[] = FALLBACK_DINAS.map((d, idx) => ({
  id: `dp-${idx + 1}`,
  dinas_id: d.id,
  image_url: d.banner_url,
  caption: `Foto Press Release Bersama Pengurus & Staf ${d.nama_singkat}`,
  periode_label: "Periode 2026",
  urutan: 1,
}));
