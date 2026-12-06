import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrganisasiManager } from "@/components/admin/OrganisasiManager";
import type { PublicOrganisasi } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminOrganisasiPage() {
  const ctx = await requireAdminContext("/admin/organisasi");
  const supabase = await createSupabaseServerClient();

  let items: PublicOrganisasi[] = [];
  if (supabase && ctx.selectedKabinet) {
    const { data } = await supabase
      .from("organisasi")
      .select("*")
      .eq("kabinet_id", ctx.selectedKabinet.id)
      .order("sort_order", { ascending: true });
    items = (data ?? []) as PublicOrganisasi[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <OrganisasiManager
          kabinetId={ctx.selectedKabinet.id}
          initialItems={items}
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
