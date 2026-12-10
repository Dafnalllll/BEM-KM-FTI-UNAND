import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { AspirasiManager } from "@/components/admin/AspirasiManager";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";

export const dynamic = "force-dynamic";

export default async function AdminAspirasiPage() {
  const ctx = await requireAdminContext("/admin/aspirasi");
  const supabase = await createSupabaseServerClient();

  let dinasList: PublicDinas[] = [];
  let items: never[] = [];

  if (supabase && ctx.selectedKabinet) {
    const [dRes, aRes] = await Promise.all([
      supabase
        .from("dinas_biro")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("urutan", { ascending: true }),
      supabase
        .from("aspirations")
        .select("*")
        .eq("kabinet_id", ctx.selectedKabinet.id)
        .order("created_at", { ascending: false }),
    ]);
    dinasList = (dRes.data ?? []) as PublicDinas[];
    items = (aRes.data ?? []) as never[];
  }

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      {ctx.selectedKabinet ? (
        <AspirasiManager
          initialItems={items}
          dinasList={dinasList}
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
