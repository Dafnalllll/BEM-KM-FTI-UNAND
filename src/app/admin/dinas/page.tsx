import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { DinasManager } from "@/components/admin/DinasManager";
import type {
  PublicDinas,
  PublicDinasPhoto,
  PublicStaff,
} from "@/lib/seed/vismayakriya-fallback";

export default async function AdminDinasPage() {
  const ctx = await requireAdminContext("/admin/dinas");
  const supabase = await createSupabaseServerClient();

  let dinas: PublicDinas[] = [];
  let photos: PublicDinasPhoto[] = [];
  let staff: PublicStaff[] = [];
  if (supabase && ctx.selectedKabinet) {
    const [dRes, pRes, sRes] = await Promise.all([
      supabase
        .from("dinas_biro")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
      supabase
        .from("dinas_photos")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
      supabase
        .from("staff")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
    ]);
    dinas = (dRes.data ?? []) as PublicDinas[];
    photos = (pRes.data ?? []) as PublicDinasPhoto[];
    staff = (sRes.data ?? []) as PublicStaff[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <DinasManager
          kabinetId={ctx.selectedKabinet.id}
          initialDinas={dinas}
          initialPhotos={photos}
          initialStaff={staff}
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
