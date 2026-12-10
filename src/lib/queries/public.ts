import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  FALLBACK_DINAS,
  FALLBACK_EVENTS,
  FALLBACK_GALLERY,
  FALLBACK_KABINET,
  FALLBACK_MENU_ITEMS,
  FALLBACK_PROGRAMS,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_STAFF,
  FALLBACK_THEME,
  type PublicDinas,
  type PublicEvent,
  type PublicGalleryAlbum,
  type PublicKabinet,
  type PublicMenuItem,
  type PublicProgram,
  type PublicSiteSettings,
  type PublicStaff,
} from "@/lib/seed/vismayakriya-fallback";
import { DEFAULT_SECTIONS_CONFIG, DEFAULT_THEME, type CabinetTheme } from "@/lib/theme/types";

function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface KabinetBundle {
  kabinet: PublicKabinet;
  theme: CabinetTheme;
  settings: PublicSiteSettings;
  menuItems: PublicMenuItem[];
  dinas: PublicDinas[];
  staff: PublicStaff[];
  programs: PublicProgram[];
  gallery: PublicGalleryAlbum[];
}

async function fetchActiveKabinetBundle(): Promise<KabinetBundle> {
  const supabase = getPublicClient();
  if (!supabase) {
    return {
      kabinet: FALLBACK_KABINET,
      theme: FALLBACK_THEME,
      settings: FALLBACK_SITE_SETTINGS,
      menuItems: FALLBACK_MENU_ITEMS,
      dinas: FALLBACK_DINAS,
      staff: FALLBACK_STAFF,
      programs: FALLBACK_PROGRAMS,
      gallery: FALLBACK_GALLERY,
    };
  }

  const { data: kabinetRow } = await supabase
    .from("kabinets")
    .select("*")
    .eq("status", "Aktif")
    .maybeSingle();

  if (!kabinetRow) {
    return {
      kabinet: FALLBACK_KABINET,
      theme: FALLBACK_THEME,
      settings: FALLBACK_SITE_SETTINGS,
      menuItems: FALLBACK_MENU_ITEMS,
      dinas: FALLBACK_DINAS,
      staff: FALLBACK_STAFF,
      programs: FALLBACK_PROGRAMS,
      gallery: FALLBACK_GALLERY,
    };
  }

  return fetchBundleForKabinetRow(supabase, kabinetRow);
}

async function fetchBundleForKabinetRow(
  supabase: NonNullable<ReturnType<typeof getPublicClient>>,
  kabinetRow: Record<string, unknown>
): Promise<KabinetBundle> {
  const kabinetId = kabinetRow.id as string;

  const [
    themeRes,
    settingsRes,
    menuRes,
    dinasRes,
    staffRes,
    programsRes,
    albumsRes,
    photosRes,
  ] = await Promise.all([
    supabase.from("cabinet_themes").select("*").eq("kabinet_id", kabinetId).maybeSingle(),
    supabase.from("site_settings").select("*").eq("kabinet_id", kabinetId).maybeSingle(),
    supabase
      .from("menu_items")
      .select("*")
      .eq("kabinet_id", kabinetId)
      .eq("is_visible", true)
      .order("urutan", { ascending: true }),
    supabase
      .from("dinas_biro")
      .select("*")
      .eq("kabinet_id", kabinetId)
      .eq("is_published", true)
      .order("urutan", { ascending: true }),
    supabase
      .from("staff")
      .select("*")
      .eq("kabinet_id", kabinetId)
      .eq("is_published", true)
      .order("urutan", { ascending: true }),
    supabase
      .from("programs")
      .select("*")
      .eq("kabinet_id", kabinetId)
      .eq("is_published", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("gallery_albums")
      .select("*")
      .eq("kabinet_id", kabinetId)
      .eq("is_published", true)
      .order("tanggal", { ascending: false }),
    supabase
      .from("gallery_photos")
      .select("*")
      .eq("kabinet_id", kabinetId)
      .order("urutan", { ascending: true }),
  ]);

  const dinasList: PublicDinas[] = (dinasRes.data ?? []).map((d) => ({
    id: d.id,
    slug: d.slug,
    nama: d.nama,
    nama_singkat: d.nama_singkat || d.nama,
    jenis: d.jenis,
    subjudul: d.subjudul || "",
    deskripsi: d.deskripsi || "",
    visi: d.visi || "",
    misi: Array.isArray(d.misi) ? d.misi : [],
    ikon_url: d.ikon_url || "",
    banner_url: d.banner_url || "",
    ketua_nama: d.ketua_nama || "",
    wakil_nama: d.wakil_nama || "",
    urutan: d.urutan ?? 0,
    is_published: Boolean(d.is_published),
  }));

  const dinasMap = new Map(dinasList.map((d) => [d.id, d]));

  const programsList: PublicProgram[] = (programsRes.data ?? []).map((p) => {
    const d = p.dinas_id ? dinasMap.get(p.dinas_id) : undefined;
    return {
      id: p.id,
      dinas_id: p.dinas_id,
      dinas_nama: d ? `${d.jenis} ${d.nama_singkat}` : "Kabinet",
      dinas_slug: d?.slug || "",
      nama: p.nama,
      slug: p.slug,
      deskripsi: p.deskripsi || "",
      tanggal: p.tanggal || "",
      lokasi: p.lokasi || "",
      status: p.status,
      dokumentasi_url: p.dokumentasi_url || "",
      is_featured: Boolean(p.is_featured),
      is_published: Boolean(p.is_published),
    };
  });

  const photosByAlbum = new Map<string, PublicGalleryAlbum["photos"]>();
  for (const ph of photosRes.data ?? []) {
    const list = photosByAlbum.get(ph.album_id) ?? [];
    list.push({
      id: ph.id,
      image_url: ph.image_url,
      caption: ph.caption || "",
      urutan: ph.urutan ?? 0,
    });
    photosByAlbum.set(ph.album_id, list);
  }

  const galleryList: PublicGalleryAlbum[] = (albumsRes.data ?? []).map((a) => ({
    id: a.id,
    dinas_id: a.dinas_id,
    judul: a.judul,
    slug: a.slug,
    deskripsi: a.deskripsi || "",
    cover_url: a.cover_url || photosByAlbum.get(a.id)?.[0]?.image_url || "",
    tanggal: a.tanggal || "",
    is_published: Boolean(a.is_published),
    photos: photosByAlbum.get(a.id) ?? [],
  }));

  const themeRow = themeRes.data;
  const theme: CabinetTheme = themeRow
    ? {
        ...DEFAULT_THEME,
        ...themeRow,
        sections_config: Array.isArray(themeRow.sections_config)
          ? themeRow.sections_config
          : DEFAULT_SECTIONS_CONFIG,
      }
    : FALLBACK_THEME;

  const settingsRow = settingsRes.data;
  const settings: PublicSiteSettings = settingsRow
    ? {
        nama_organisasi: settingsRow.nama_organisasi || FALLBACK_SITE_SETTINGS.nama_organisasi,
        subjudul_organisasi: settingsRow.subjudul_organisasi || FALLBACK_SITE_SETTINGS.subjudul_organisasi,
        logo_url: settingsRow.logo_url || FALLBACK_SITE_SETTINGS.logo_url,
        favicon_url: settingsRow.favicon_url || FALLBACK_SITE_SETTINGS.favicon_url,
        email: settingsRow.email || "",
        telepon: settingsRow.telepon || "",
        alamat: settingsRow.alamat || "",
        instagram_url: settingsRow.instagram_url || "",
        linkedin_url: settingsRow.linkedin_url || "",
        youtube_url: settingsRow.youtube_url || "",
        tiktok_url: settingsRow.tiktok_url || "",
        teks_footer: settingsRow.teks_footer || FALLBACK_SITE_SETTINGS.teks_footer,
      }
    : FALLBACK_SITE_SETTINGS;

  const menuItems: PublicMenuItem[] =
    menuRes.data && menuRes.data.length > 0
      ? menuRes.data.map((m) => ({
          id: m.id,
          label: m.label,
          href: m.href,
          parent_id: m.parent_id,
          urutan: m.urutan,
          is_visible: m.is_visible,
        }))
      : FALLBACK_MENU_ITEMS;

  const kabinet: PublicKabinet = {
    id: kabinetId,
    nama: (kabinetRow.nama as string) || FALLBACK_KABINET.nama,
    slug: (kabinetRow.slug as string) || FALLBACK_KABINET.slug,
    periode: (kabinetRow.periode as string) || FALLBACK_KABINET.periode,
    tagline: (kabinetRow.tagline as string) || "",
    deskripsi: (kabinetRow.deskripsi as string) || "",
    visi: (kabinetRow.visi as string) || "",
    misi: Array.isArray(kabinetRow.misi) ? kabinetRow.misi : [],
    filosofi_nama: (kabinetRow.filosofi_nama as string) || "",
    filosofi_detail: Array.isArray(kabinetRow.filosofi_detail) ? kabinetRow.filosofi_detail : [],
    logo_url: (kabinetRow.logo_url as string) || "",
    hero_image_url: (kabinetRow.hero_image_url as string) || "",
    struktur_image_url: (kabinetRow.struktur_image_url as string) || "",
    status: (kabinetRow.status as PublicKabinet["status"]) || "Aktif",
    stats: Array.isArray(kabinetRow.stats) ? kabinetRow.stats : FALLBACK_KABINET.stats,
  };

  return {
    kabinet,
    theme,
    settings,
    menuItems,
    dinas: dinasList,
    staff: (staffRes.data ?? []).map((s) => ({
      id: s.id,
      dinas_id: s.dinas_id,
      nama: s.nama,
      jabatan: s.jabatan,
      jurusan: s.jurusan || "",
      angkatan: s.angkatan || "",
      foto_url: s.foto_url || "",
      instagram_url: s.instagram_url || "",
      linkedin_url: s.linkedin_url || "",
      is_kabinet_inti: Boolean(s.is_kabinet_inti),
      urutan: s.urutan ?? 0,
      is_published: Boolean(s.is_published),
    })),
    programs: programsList,
    gallery: galleryList,
  };
}

export const getActiveKabinetBundle = unstable_cache(
  fetchActiveKabinetBundle,
  ["active-kabinet-bundle"],
  {
    revalidate: 60,
    tags: ["kabinet-active", "theme", "public-content"],
  }
);

export async function getArchivedKabinets(): Promise<PublicKabinet[]> {
  const supabase = getPublicClient();
  if (!supabase) {
    return [FALLBACK_KABINET];
  }
  const { data } = await supabase
    .from("kabinets")
    .select("*")
    .in("status", ["Aktif", "Arsip"])
    .order("created_at", { ascending: false });

  if (!data || data.length === 0) return [FALLBACK_KABINET];
  return data.map((k) => ({
    id: k.id,
    nama: k.nama,
    slug: k.slug,
    periode: k.periode,
    tagline: k.tagline || "",
    deskripsi: k.deskripsi || "",
    visi: k.visi || "",
    misi: Array.isArray(k.misi) ? k.misi : [],
    filosofi_nama: k.filosofi_nama || "",
    filosofi_detail: Array.isArray(k.filosofi_detail) ? k.filosofi_detail : [],
    logo_url: k.logo_url || "",
    hero_image_url: k.hero_image_url || "",
    struktur_image_url: k.struktur_image_url || "",
    status: k.status,
    stats: Array.isArray(k.stats) ? k.stats : [],
  }));
}

export async function getKabinetBundleBySlug(
  slug: string
): Promise<KabinetBundle | null> {
  const supabase = getPublicClient();
  if (!supabase) {
    if (slug === FALLBACK_KABINET.slug) {
      return {
        kabinet: FALLBACK_KABINET,
        theme: FALLBACK_THEME,
        settings: FALLBACK_SITE_SETTINGS,
        menuItems: FALLBACK_MENU_ITEMS,
        dinas: FALLBACK_DINAS,
        staff: FALLBACK_STAFF,
        programs: FALLBACK_PROGRAMS,
        gallery: FALLBACK_GALLERY,
      };
    }
    return null;
  }

  const { data: kabinetRow } = await supabase
    .from("kabinets")
    .select("*")
    .eq("slug", slug)
    .in("status", ["Aktif", "Arsip"])
    .maybeSingle();

  if (!kabinetRow) return null;
  return fetchBundleForKabinetRow(supabase, kabinetRow);
}

export async function getPublicCalendarEvents(
  kabinetId: string
): Promise<PublicEvent[]> {
  const supabase = getPublicClient();
  if (!supabase) {
    return FALLBACK_EVENTS;
  }

  // Query ONLY the safe public_events view (excludes Internal events, created_by, internal_notes)
  const { data } = await supabase
    .from("public_events")
    .select("*")
    .eq("kabinet_id", kabinetId)
    .order("mulai", { ascending: true });

  if (!data) return [];
  return data.map((e) => ({
    id: e.id,
    kabinet_id: e.kabinet_id,
    judul: e.judul,
    deskripsi: e.deskripsi || "",
    mulai: e.mulai,
    selesai: e.selesai,
    lokasi: e.lokasi || "",
    kategori: e.kategori,
    dinas_id: e.dinas_id,
    link: e.link || "",
    visibility: "Publik",
    status: "Published",
  }));
}
