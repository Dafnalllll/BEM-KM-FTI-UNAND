import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { MenuManager } from "@/components/admin/MenuManager";
import { FALLBACK_MENU_ITEMS, type PublicMenuItem } from "@/lib/seed/vismayakriya-fallback";

export default async function AdminMenuPage() {
  const ctx = await requireAdminContext("/admin/menu");
  const supabase = await createSupabaseServerClient();

  let items: PublicMenuItem[] = FALLBACK_MENU_ITEMS;
  if (supabase && ctx.selectedKabinet) {
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("kabinet_id", ctx.selectedKabinet.id)
      .order("urutan", { ascending: true });

    if (data && data.length > 0) {
      items = data as PublicMenuItem[];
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
        <MenuManager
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
