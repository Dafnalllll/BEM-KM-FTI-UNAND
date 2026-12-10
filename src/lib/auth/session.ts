import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/lib/auth/roles";

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, dinas_id, must_change_password, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) return null;

  return profile as UserProfile;
}
