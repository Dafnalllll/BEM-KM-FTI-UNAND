import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { PengaturanEditor } from "@/components/admin/PengaturanEditor";
import { FALLBACK_SITE_SETTINGS, type PublicSiteSettings } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminPengaturanPage() {
  const ctx = await requireAdminContext("/admin/pengaturan");
  const supabase = await createSupabaseServerClient();

  let settings: PublicSiteSettings = FALLBACK_SITE_SETTINGS;
  if (supabase && ctx.selectedKabinet) {
    const { data } = await supabase
      .from("site_settings")
      .select("*")
      .eq("kabinet_id", ctx.selectedKabinet.id)
      .maybeSingle();
    if (data) {
      settings = { ...FALLBACK_SITE_SETTINGS, ...data };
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
        <PengaturanEditor
          kabinetId={ctx.selectedKabinet.id}
          initialSettings={settings}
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
