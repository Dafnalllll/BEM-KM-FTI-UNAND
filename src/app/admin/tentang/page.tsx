import { requireAdminContext } from "@/lib/auth/admin-guard";
import { AdminShell } from "@/components/admin/AdminShell";
import { TentangEditor } from "@/components/admin/TentangEditor";

export default async function AdminTentangPage() {
  const ctx = await requireAdminContext("/admin/tentang");

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <TentangEditor
          kabinet={ctx.selectedKabinet}
          isReadOnly={ctx.isReadOnly}
        />
      ) : (
        <p className="text-sm text-[var(--color-body)]">
          Silakan buat kabinet terlebih dahulu di menu Kabinet.
        </p>
      )}
    </AdminShell>
  );
}
