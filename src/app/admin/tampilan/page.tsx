import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { TampilanCustomizer } from "@/components/admin/TampilanCustomizer";
import { DEFAULT_THEME, type CabinetTheme } from "@/lib/theme/types";

export default async function AdminTampilanPage() {
  const ctx = await requireAdminContext("/admin/tampilan");
  const supabase = await createSupabaseServerClient();

  let theme: CabinetTheme = DEFAULT_THEME;
  if (supabase && ctx.selectedKabinet) {
    const { data } = await supabase
      .from("cabinet_themes")
      .select("*")
      .eq("kabinet_id", ctx.selectedKabinet.id)
      .maybeSingle();
    if (data) {
      theme = { ...DEFAULT_THEME, ...data } as CabinetTheme;
    }
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <TampilanCustomizer
          kabinetId={ctx.selectedKabinet.id}
          initialTheme={theme}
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
