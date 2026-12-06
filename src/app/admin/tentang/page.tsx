import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { TentangEditor } from "@/components/admin/TentangEditor";
import type { PublicFilosofi } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminTentangPage() {
  const ctx = await requireAdminContext("/admin/tentang");
  const supabase = await createSupabaseServerClient();

  let filosofi: PublicFilosofi[] = [];
  if (supabase && ctx.selectedKabinet) {
    const { data } = await supabase
      .from("tentang_filosofi")
      .select("*")
      .eq("kabinet_id", ctx.selectedKabinet.id)
      .order("sort_order", { ascending: true });
    filosofi = (data ?? []) as PublicFilosofi[];
  }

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
          initialFilosofi={filosofi}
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
