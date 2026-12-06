import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { DinasManager } from "@/components/admin/DinasManager";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminDinasPage() {
  const ctx = await requireAdminContext("/admin/dinas");
  const supabase = await createSupabaseServerClient();

  let dinas: PublicDinas[] = [];
  if (supabase && ctx.selectedKabinet) {
    const { data } = await supabase
      .from("dinas_biro")
      .select("*")
      .eq("kabinet_id", ctx.selectedKabinet.id)
      .order("urutan", { ascending: true });
    dinas = (data ?? []) as PublicDinas[];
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
