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
    id: "d-audkes",
    slug: "audkes",
    nama: "Audit & Kesekretariatan",
    nama_singkat: "Audkes",
    jenis: "Biro",
    subjudul:
      "Mengelola tata kelola administrasi surat-menyurat, pengarsipan digital kabinet, dan audit internal demi transparansi.",
    deskripsi:
      "Biro Audit Internal dan Kestari berperan dalam menjaga ketertiban, administrasi, dan keberlangsungan internal BEM KM FTI UNAND.",
    visi: "Menjadi biro yang profesional, transparan, dan akuntabel dalam pengelolaan administrasi serta pengawasan internal.",
    misi: [
      "Membangun lingkungan organisasi yang solid dan harmonis.",
      "Menjalankan monitoring dan evaluasi secara konsisten.",
      "Memastikan setiap pengurus memahami peran dan tanggung jawabnya.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Audkes.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release AUDKES.webp",
    ketua_nama: "Equilibrilio Adilia",
    wakil_nama: "Monica Cania",
    urutan: 1,
    is_published: true,
  },
  {
    id: "d-kso",
    slug: "kso",
    nama: "Kesenian & Olahraga",
    nama_singkat: "KSO",
    jenis: "Biro",
    subjudul:
      "Mendukung pengembangan minat dan bakat mahasiswa melalui kolaborasi di bidang seni dan olahraga.",
    deskripsi:
      "Biro dalam BEM KM FTI UNAND yang berperan dalam mendukung dan berkolaborasi dengan UKM yang bergerak di bidang seni dan olahraga.",
    visi: "Mewujudkan lingkungan yang aktif, kreatif, sehat, dan kolaboratif melalui pengembangan minat dan bakat.",
    misi: [
      "Menyediakan wadah bagi anggota untuk mengembangkan minat dan bakat di bidang kesenian dan olahraga.",
      "Menyelenggarakan kegiatan yang meningkatkan kebersamaan dan sportivitas.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/kso.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/FotoPress Release KSO.webp",
    ketua_nama: "Muhammad Farrel Giovanni",
    wakil_nama: "Adila Bintang",
    urutan: 2,
    is_published: true,
  },
  {
    id: "d-adkesma",
    slug: "adkesma",
    nama: "Advokasi & Kesejahteraan Mahasiswa",
    nama_singkat: "Adkesma",
    jenis: "Dinas",
    subjudul:
      "Garda terdepan dalam mengawal aspirasi, beasiswa, isu UKT, fasilitas kampus, dan kesehatan mental mahasiswa.",
    deskripsi:
      "Dinas Adkesma berfokus menampung serta membantu KM FTI yang terkendala perkuliahan dan mengaudisikannya ke pihak pimpinan fakultas.",
    visi: "Mewujudkan profesionalitas dalam melayani serta advokatif dan edukatif demi keadilan dan kesejahteraan mahasiswa FTI.",
    misi: [
      "Aktif menangani permasalahan mahasiswa FTI.",
      "Menampung dan memperjuangkan aspirasi mahasiswa.",
      "Menyampaikan informasi beasiswa dan kebijakan secara informatif.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Adkesma.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release ADKESMA.webp",
    ketua_nama: "Ahmad Faiz Batubara",
    wakil_nama: "Khalisah Iori Syakirah",
    urutan: 3,
    is_published: true,
  },
  {
    id: "d-eksternal",
    slug: "eksternal",
    nama: "Hubungan Eksternal",
    nama_singkat: "Eksternal",
    jenis: "Dinas",
    subjudul:
      "Membangun jejaring kolaborasi lintas kampus, alumni, industri teknologi, dan masyarakat luas.",
    deskripsi:
      "Dinas Eksternal memperkuat eksistensi FTI sekaligus menjalin dan mengembangkan relasi dengan berbagai pihak di luar fakultas.",
    visi: "Menjadikan Dinas Eksternal sebagai pintu kolaborasi FTI yang aktif mencari peluang dan menjaga relasi.",
    misi: [
      "Menjaga hubungan dan komunikasi dengan pihak eksternal.",
      "Membuka kolaborasi yang relevan dan bermanfaat bagi KM FTI.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Eksternal.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Realese EKTERNAL.webp",
    ketua_nama: "Muhammad Farid Al Hafizh",
    wakil_nama: "Aisyah Widia Wati. H",
    urutan: 4,
    is_published: true,
  },
  {
    id: "d-internal",
    slug: "internal",
    nama: "Hubungan Internal",
    nama_singkat: "Internal",
    jenis: "Dinas",
    subjudul:
      "Perekat keharmonisan, konsolidasi, dan sinergi bersama Himpunan dan UKM di lingkungan FTI.",
    deskripsi:
      "Dinas Internal menjaga keharmonisan dan solidaritas KM FTI melalui komunikasi, koordinasi, dan pengawalan Kalender FTI.",
    visi: "Mewujudkan Dinas Internal yang mampu menyatukan langkah dan menjaga keterhubungan yang kuat di internal KM FTI.",
    misi: [
      "Membangun komunikasi internal yang efektif.",
      "Memperkuat solidaritas dan kekeluargaan KM FTI.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Internal.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release INTERNAL.webp",
    ketua_nama: "Ferdian Rahman",
    wakil_nama: "Adinda Queen Salsabilla",
    urutan: 5,
    is_published: true,
  },
  {
    id: "d-kastrat",
    slug: "kastrat",
    nama: "Kajian & Aksi Strategis",
    nama_singkat: "Kastrat",
    jenis: "Dinas",
    subjudul:
      "Pusat analisis intelektual, telaah kebijakan publik, advokasi kesetaraan, dan pergerakan kritis mahasiswa.",
    deskripsi:
      "Dinas Kastrat berperan sebagai pusat kajian dan penggerak advokasi melalui riset berbasis data dan analisis kritis.",
    visi: "Menjadi lokomotif pergerakan mahasiswa yang kritis, berbasis data dan riset, progresif, serta humanis.",
    misi: [
      "Menghasilkan kajian berbasis data dan objektif.",
      "Mengawal aspirasi mahasiswa secara strategis.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Kastrat.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release KASTRAT.webp",
    ketua_nama: "Bayu Mutawakkil",
    wakil_nama: "Rajel Novita",
    urutan: 6,
    is_published: true,
  },
  {
    id: "d-medinkraf",
    slug: "medinkraf",
    nama: "Media, Informasi, & Kreatif",
    nama_singkat: "Medinkraf",
    jenis: "Dinas",
    subjudul:
      "Etalase visual, arsitek konten kreatif, videografi, dan manajemen saluran informasi digital kabinet.",
    deskripsi:
      "Dinas Medinkraf mengelola komunikasi visual, publikasi digital, dan dokumentasi kegiatan BEM KM FTI UNAND.",
    visi: "Menjadi dinas yang proaktif dan inovatif dalam pengelolaan konten multimedia serta pusat informasi terpercaya.",
    misi: [
      "Menyediakan informasi yang akurat dan terkini.",
      "Menghadirkan konten kreatif dan inspiratif.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Medinkraf.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release MEDINKRAF.webp",
    ketua_nama: "Muhammad Ikhsan Pratama",
    wakil_nama: "Fazira Naysa",
    urutan: 7,
    is_published: true,
  },
  {
    id: "d-psdm",
    slug: "psdm",
    nama: "Pengembangan Sumber Daya Mahasiswa",
    nama_singkat: "PSDM",
    jenis: "Dinas",
    subjudul:
      "Kawah candradimuka penempaan karakter, kepemimpinan, dan kaderisasi penerus estafet pergerakan.",
    deskripsi:
      "Dinas PSDM mengembangkan potensi mahasiswa melalui program pembinaan hardskill, softskill, dan kepemimpinan.",
    visi: "Mewujudkan BEM KM FTI UNAND sebagai pusat pembentukan pribadi yang bertaqwa, berprestasi, dan inspiratif.",
    misi: [
      "Memfasilitasi pengembangan potensi dan kompetensi mahasiswa.",
      "Mengembangkan kepemimpinan yang kolaboratif dan inspiratif.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Psdm.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release PSDM.webp",
    ketua_nama: "Zaki Alfurqani",
    wakil_nama: "Adinda Najwa Otvatiani",
    urutan: 8,
    is_published: true,
  },
  {
    id: "d-ristek",
    slug: "ristek",
    nama: "Riset & Teknologi",
    nama_singkat: "Ristek",
    jenis: "Dinas",
    subjudul:
      "Katalisator riset inovatif, kompetisi IT, dan pengembangan solusi teknologi civitas akademika.",
    deskripsi:
      "Dinas Ristek mendorong budaya riset dan inovasi teknologi di FTI UNAND melalui kajian, kompetisi, dan pengembangan IT.",
    visi: "Menjadikan Dinas Riset dan Teknologi sebagai pusat pengembangan riset dan inovasi teknologi yang berkelanjutan.",
    misi: [
      "Mengembangkan budaya riset dan berpikir ilmiah.",
      "Mendorong pemanfaatan teknologi untuk akademik dan organisasi.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Ristek.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release RISTEK.webp",
    ketua_nama: "Arib Jilham",
    wakil_nama: "Ayesah Lutfiah Maharani",
    urutan: 9,
    is_published: true,
  },
  {
    id: "d-sosmasling",
    slug: "sosmasling",
    nama: "Sosial Masyarakat & Lingkungan Hidup",
    nama_singkat: "Sosmasling",
    jenis: "Dinas",
    subjudul:
      "Saluran dedikasi sosial, desa binaan, aksi tanggap kebencanaan, dan pelestarian lingkungan hidup.",
    deskripsi:
      "Dinas Sosmasling berfokus pada pengabdian masyarakat serta kepedulian terhadap isu sosial dan lingkungan.",
    visi: "Mewujudkan wadah yang aktif, peduli, dan responsif dalam meningkatkan kontribusi mahasiswa FTI terhadap masyarakat.",
    misi: [
      "Menyelenggarakan program kerja kepedulian sosial dan pelestarian lingkungan.",
      "Menumbuhkan empati dan kepekaan sosial mahasiswa FTI.",
    ],
    ikon_url: "/vismayakriya/dinasvismayakriya/logo/Sosmasling.png",
    banner_url: "/vismayakriya/dinasvismayakriya/Foto bersama Press Release/Foto Press Release SOSMASLING.webp",
    ketua_nama: "Faiz Anargya",
    wakil_nama: "Zhafira Fatihah Oswiputri",
    urutan: 10,
    is_published: true,
  },
];

export const FALLBACK_STAFF: PublicStaff[] = [
  {
    id: "s-gov",
    dinas_id: null,
    nama: "Mujahid Adlis Salam",
    jabatan: "Gubernur BEM KM FTI",
    jurusan: "Teknik Komputer",
    prodi: "Teknik Komputer",
    angkatan: "2023",
    foto_url: "/vismayakriya/dinasvismayakriya/press release/Inti_Mujahid Adlis Salam.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "https://linkedin.com",
    is_kabinet_inti: true,
    core_group: "gubernur",
    role_level: "pimpinan",
    urutan: 1,
    is_published: true,
  },
  {
    id: "s-wagub",
    dinas_id: null,
    nama: "Muhammad Farid Junaidi",
    jabatan: "Wakil Gubernur BEM KM FTI",
    jurusan: "Sistem Informasi",
    prodi: "Sistem Informasi",
    angkatan: "2023",
    foto_url: "/vismayakriya/dinasvismayakriya/press release/Inti_Muhammad Farid Junaidi.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "https://linkedin.com",
    is_kabinet_inti: true,
    core_group: "wakil",
    role_level: "pimpinan",
    urutan: 2,
    is_published: true,
  },
  {
    id: "s-sekda",
    dinas_id: null,
    nama: "Alya Ananta Taufik",
    jabatan: "Sekretaris Daerah",
    jurusan: "Sistem Informasi",
    prodi: "Sistem Informasi",
    angkatan: "2023",
    foto_url: "/vismayakriya/dinasvismayakriya/press release/Inti_Alya Ananta Taufik.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "https://linkedin.com",
    is_kabinet_inti: true,
    core_group: "sekretariat",
    role_level: "pimpinan",
    urutan: 3,
    is_published: true,
  },
  {
    id: "s-benda",
    dinas_id: null,
    nama: "Ashyra Prasiwi",
    jabatan: "Bendahara Daerah",
    jurusan: "Sistem Informasi",
    prodi: "Sistem Informasi",
    angkatan: "2024",
    foto_url: "/vismayakriya/dinasvismayakriya/press release/Inti_Ashyra Prasiwi.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "https://linkedin.com",
    is_kabinet_inti: true,
    core_group: "keuangan",
    role_level: "pimpinan",
    urutan: 4,
    is_published: true,
  },
  {
    id: "s-audkes-1",
    dinas_id: "d-audkes",
    nama: "Equilibrilio Adilia",
    jabatan: "Kepala Biro Audkes",
    jurusan: "Teknik Komputer",
    angkatan: "2024",
    foto_url: "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Equilibrilio Adilia.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "",
    is_kabinet_inti: false,
    role_level: "pimpinan",
    urutan: 1,
    is_published: true,
  },
  {
    id: "s-audkes-2",
    dinas_id: "d-audkes",
    nama: "Monica Cania",
    jabatan: "Sekretaris Biro Audkes",
    jurusan: "Teknik Komputer",
    angkatan: "2024",
    foto_url: "/vismayakriya/dinasvismayakriya/staff release/audkes/Audkes_Monica Cania.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "",
    is_kabinet_inti: false,
    role_level: "pimpinan",
    urutan: 2,
    is_published: true,
  },
  {
    id: "s-adkesma-1",
    dinas_id: "d-adkesma",
    nama: "Ahmad Faiz Batubara",
    jabatan: "Kepala Dinas Adkesma",
    jurusan: "Sistem Informasi",
    angkatan: "2024",
    foto_url: "/vismayakriya/dinasvismayakriya/staff release/adkesma/Adkesma_Ahmad Faiz Batubara.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "",
    is_kabinet_inti: false,
    role_level: "pimpinan",
    urutan: 1,
    is_published: true,
  },
  {
    id: "s-eksternal-1",
    dinas_id: "d-eksternal",
    nama: "Muhammad Farid Al Hafizh",
    jabatan: "Kepala Dinas Eksternal",
    jurusan: "Teknik Komputer",
    angkatan: "2024",
    foto_url: "/vismayakriya/dinasvismayakriya/staff release/Eksternal/Eksternal_Muhammad Farid Al Hafizh.webp",
    instagram_url: "https://instagram.com",
    linkedin_url: "",
    is_kabinet_inti: false,
    role_level: "pimpinan",
    urutan: 1,
    is_published: true,
  },
];

export const FALLBACK_PROGRAMS: PublicProgram[] = [
  {
    id: "p-1",
    dinas_id: "d-audkes",
    dinas_nama: "Biro Audkes",
    dinas_slug: "audkes",
    nama: "Maternal (Manajemen Kinerja Internal)",
    slug: "maternal",
    deskripsi:
      "Menjaga kebersihan dan kerapian sekretariat serta penyusunan SOP dan PAP guna menciptakan lingkungan kerja yang teratur.",
    tanggal: "Selama Kepengurusan",
    lokasi: "Sekretariat BEM KM FTI UNAND",
    status: "Berjalan",
    dokumentasi_url: "",
    is_featured: true,
    is_published: true,
  },
  {
    id: "p-2",
    dinas_id: "d-audkes",
    dinas_nama: "Biro Audkes",
    dinas_slug: "audkes",
    nama: "Harmoni Vismayakriya",
    slug: "harmoni-vismayakriya",
    deskripsi:
      "Sarana refreshing dan penguatan solidaritas antar seluruh pengurus BEM KM FTI UNAND.",
    tanggal: "Juni 2026",
    lokasi: "Padang",
    status: "Terlaksana",
    dokumentasi_url: "",
    is_featured: true,
    is_published: true,
  },
  {
    id: "p-3",
    dinas_id: "d-adkesma",
    dinas_nama: "Dinas Adkesma",
    dinas_slug: "adkesma",
    nama: "Advotalk & Pengawalan Aspirasi",
    slug: "advotalk",
    deskripsi:
      "Forum dialog terbuka mahasiswa bersama pimpinan fakultas untuk membahas isu akademik, UKT, dan fasilitas kampus.",
    tanggal: "September 2026",
    lokasi: "Aula FTI UNAND",
    status: "Berjalan",
    dokumentasi_url: "",
    is_featured: true,
    is_published: true,
  },
  {
    id: "p-4",
    dinas_id: "d-internal",
    dinas_nama: "Dinas Internal",
    dinas_slug: "internal",
    nama: "BAKTI FTI & Kalibrasi Ormawa",
    slug: "bakti-fti",
    deskripsi:
      "Penyambutan mahasiswa baru FTI serta penguatan kolaborasi antara BEM, Himpunan, dan UKMF di lingkungan FTI.",
    tanggal: "Agustus 2026",
    lokasi: "Kampus Limau Manis UNAND",
    status: "Terlaksana",
    dokumentasi_url: "",
    is_featured: true,
    is_published: true,
  },
  {
    id: "p-5",
    dinas_id: "d-ristek",
    dinas_nama: "Dinas Ristek",
    dinas_slug: "ristek",
    nama: "FTI Hackathon & Techcorner",
    slug: "fti-hackathon",
    deskripsi:
      "Kompetisi pengembangan solusi teknologi inovatif dan publikasi riset mahasiswa FTI.",
    tanggal: "Oktober 2026",
    lokasi: "FTI UNAND",
    status: "Akan Datang",
    dokumentasi_url: "",
    is_featured: true,
    is_published: true,
  },
  {
    id: "p-6",
    dinas_id: "d-sosmasling",
    dinas_nama: "Dinas Sosmasling",
    dinas_slug: "sosmasling",
    nama: "FTI Lentera Cakrawala & Bina Desa",
    slug: "bina-desa",
    deskripsi:
      "Program pengabdian masyarakat, edukasi literasi digital, dan aksi pelestarian lingkungan bersama warga desa mitra.",
    tanggal: "November 2026",
    lokasi: "Desa Mitra Sumatera Barat",
    status: "Akan Datang",
    dokumentasi_url: "",
    is_featured: true,
    is_published: true,
  },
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
