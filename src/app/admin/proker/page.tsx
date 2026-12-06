import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProkerManager } from "@/components/admin/ProkerManager";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminProkerPage() {
  const ctx = await requireAdminContext("/admin/proker");
  const supabase = await createSupabaseServerClient();

  let dinasList: PublicDinas[] = [];
  let programs: never[] = [];

  if (supabase && ctx.selectedKabinet) {
    const [d, p] = await Promise.all([
      supabase
        .from("dinas_biro")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
      supabase
        .from("programs")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("created_at", { ascending: false }),
    ]);
    dinasList = (d.data ?? []) as PublicDinas[];
    programs = (p.data ?? []) as never[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <ProkerManager
          kabinetId={ctx.selectedKabinet.id}
          dinasList={dinasList}
          initialPrograms={programs}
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
