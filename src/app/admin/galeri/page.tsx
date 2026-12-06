import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { GaleriManager } from "@/components/admin/GaleriManager";
import type { PublicGalleryAlbum } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminGaleriPage() {
  const ctx = await requireAdminContext("/admin/galeri");
  const supabase = await createSupabaseServerClient();

  let albums: PublicGalleryAlbum[] = [];

  if (supabase && ctx.selectedKabinet) {
    const [aRes, pRes] = await Promise.all([
      supabase
        .from("gallery_albums")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("tanggal", { ascending: false }),
      supabase
        .from("gallery_photos")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
    ]);

    const photoMap = new Map<string, PublicGalleryAlbum["photos"]>();
    for (const p of pRes.data ?? []) {
      const list = photoMap.get(p.album_id) ?? [];
      list.push({
        id: p.id,
        image_url: p.image_url,
        caption: p.caption || "",
        urutan: p.urutan ?? 0,
      });
      photoMap.set(p.album_id, list);
    }

    albums = (aRes.data ?? []).map((a) => ({
      id: a.id,
      dinas_id: a.dinas_id,
      judul: a.judul,
      slug: a.slug,
      deskripsi: a.deskripsi || "",
      cover_url: a.cover_url || "",
      tanggal: a.tanggal || "",
      is_published: Boolean(a.is_published),
      photos: photoMap.get(a.id) ?? [],
    }));
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <GaleriManager
          kabinetId={ctx.selectedKabinet.id}
          initialAlbums={albums}
          isReadOnly={ctx.isReadOnly}
        />
      ) : (
        <p className="text-sm text-[var(--color-body)]">
          Buat kabinet terlebih dahulu.
        </p>
      )}
    </AdminShell>
  );
}
