import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { PenggunaManager } from "@/components/admin/PenggunaManager";
import type { UserProfile } from "@/lib/auth/roles";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminPenggunaPage() {
  const ctx = await requireAdminContext("/admin/pengguna");
  const supabase = await createSupabaseServerClient();

  let users: UserProfile[] = [];
  let dinasList: PublicDinas[] = [];
  let auditLogs: never[] = [];

  if (supabase) {
    const [uRes, dRes, aRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      ctx.selectedKabinet
        ? supabase
            .from("dinas_biro")
            .select("*")
            .eq("kabinet_id", ctx.selectedKabinet.id)
            .order("urutan", { ascending: true })
        : Promise.resolve({ data: [] }),
      supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    users = (uRes.data ?? []) as UserProfile[];
    dinasList = (dRes.data ?? []) as PublicDinas[];
    auditLogs = (aRes.data ?? []) as never[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      <PenggunaManager
        users={users}
        dinasList={dinasList}
        auditLogs={auditLogs}
      />
    </AdminShell>
  );
}
