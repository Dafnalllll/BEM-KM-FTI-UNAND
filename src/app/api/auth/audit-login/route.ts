import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { recordAuditLog } from "@/lib/audit";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await recordAuditLog({
    actorId: user.id,
    action: "LOGIN_SUCCESS",
    targetType: "auth",
    targetId: user.id,
    metadata: { email: user.email },
  });

  return NextResponse.json({ ok: true });
}
