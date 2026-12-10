import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { KalenderManager } from "@/components/admin/KalenderManager";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";

export const dynamic = "force-dynamic";

export default async function AdminKalenderPage() {
  const ctx = await requireAdminContext("/admin/kalender");
  const supabase = await createSupabaseServerClient();

  let dinasList: PublicDinas[] = [];
  let events: never[] = [];

  if (supabase && ctx.selectedKabinet) {
    const [dRes, eRes] = await Promise.all([
      supabase
        .from("dinas_biro")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
      supabase
        .from("events")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("mulai", { ascending: true }),
    ]);
    dinasList = (dRes.data ?? []) as PublicDinas[];
    events = (eRes.data ?? []) as never[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <KalenderManager
          kabinetId={ctx.selectedKabinet.id}
          profile={ctx.profile}
          dinasList={dinasList}
          initialEvents={events}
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
