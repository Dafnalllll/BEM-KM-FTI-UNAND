import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canAccessAdminPath, getRoleRedirectPath, type UserProfile, type UserRole } from "@/lib/auth/roles";
import type { PublicKabinet } from "@/lib/seed/vismayakriya-fallback";

export interface AdminContext {
  profile: UserProfile;
  kabinets: PublicKabinet[];
  selectedKabinet: PublicKabinet | null;
  isReadOnly: boolean;
}

export async function requireAdminContext(pathname: string): Promise<AdminContext> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(pathname)}`);
  }

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, dinas_id, must_change_password, is_active")
    .eq("id", user.id)
    .single();

  if (!profileRow || !profileRow.is_active) {
    redirect("/login?error=inactive");
  }

  const profile = profileRow as UserProfile;

  if (profile.must_change_password) {
    redirect("/ganti-password");
  }

  if (!canAccessAdminPath(profile.role as UserRole, pathname)) {
    redirect(getRoleRedirectPath(profile.role as UserRole));
  }

  const { data: kabinetRows } = await supabase
    .from("kabinets")
    .select("*")
    .order("created_at", { ascending: false });

  const kabinets: PublicKabinet[] = (kabinetRows ?? []).map((k) => ({
    id: k.id,
    nama: k.nama,
    slug: k.slug,
    periode: k.periode,
    tagline: k.tagline || "",
    deskripsi: k.deskripsi || "",
    visi: k.visi || "",
    misi: Array.isArray(k.misi) ? k.misi : [],
    filosofi_nama: k.filosofi_nama || "",
    filosofi_detail: Array.isArray(k.filosofi_detail) ? k.filosofi_detail : [],
    logo_url: k.logo_url || "",
    hero_image_url: k.hero_image_url || "",
    struktur_image_url: k.struktur_image_url || "",
    status: k.status,
    stats: Array.isArray(k.stats) ? k.stats : [],
  }));

  const cookieStore = await cookies();
  const cookieKabinetId = cookieStore.get("admin_kabinet_id")?.value;

  const selectedKabinet =
    kabinets.find((k) => k.id === cookieKabinetId) ??
    kabinets.find((k) => k.status === "Aktif") ??
    kabinets[0] ??
    null;

  const isReadOnly = selectedKabinet?.status === "Arsip";

  return {
    profile,
    kabinets,
    selectedKabinet,
    isReadOnly,
  };
}
