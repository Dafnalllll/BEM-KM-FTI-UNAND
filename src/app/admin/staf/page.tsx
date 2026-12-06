import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { StafManager } from "@/components/admin/StafManager";
import type { PublicDinas, PublicStaff } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminStafPage() {
  const ctx = await requireAdminContext("/admin/staf");
  const supabase = await createSupabaseServerClient();

  let dinasList: PublicDinas[] = [];
  let staffList: PublicStaff[] = [];

  if (supabase && ctx.selectedKabinet) {
    const [d, s] = await Promise.all([
      supabase
        .from("dinas_biro")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
      supabase
        .from("staff")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
    ]);
    dinasList = (d.data ?? []) as PublicDinas[];
    staffList = (s.data ?? []) as PublicStaff[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <StafManager
          kabinetId={ctx.selectedKabinet.id}
          dinasList={dinasList}
          initialStaff={staffList}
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
