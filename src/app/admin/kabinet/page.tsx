import { requireAdminContext } from "@/lib/auth/admin-guard";
import { AdminShell } from "@/components/admin/AdminShell";
import { KabinetManager } from "@/components/admin/KabinetManager";

export default async function AdminKabinetPage() {
  const ctx = await requireAdminContext("/admin/kabinet");

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      <KabinetManager
        kabinets={ctx.kabinets}
        isSuperAdmin={ctx.profile.role === "SUPER_ADMIN"}
      />
    </AdminShell>
  );
}
