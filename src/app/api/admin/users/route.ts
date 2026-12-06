import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit";

const createUserSchema = z.object({
  email: z.string().email(),
  full_name: z.string().min(2).max(120),
  password: z.string().min(8).max(100),
  role: z.enum(["SUPER_ADMIN", "EDITOR_KONTEN", "ASPIRASI_VIEWER", "INTERNAL"]),
  dinas_id: z.string().uuid().nullable().optional(),
});

async function requireSuperAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active || profile.role !== "SUPER_ADMIN") {
    return null;
  }
  return profile;
}

export async function POST(request: Request) {
  const actor = await requireSuperAdmin();
  if (!actor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data akun tidak valid." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: created, error } = await admin.auth.admin.createUser({
    email: parsed.data.email.trim(),
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name.trim() },
  });

  if (error || !created.user) {
    return NextResponse.json(
      { error: error?.message || "Gagal membuat akun." },
      { status: 400 }
    );
  }

  const { error: profErr } = await admin.from("profiles").upsert({
    id: created.user.id,
    email: parsed.data.email.trim(),
    full_name: parsed.data.full_name.trim(),
    role: parsed.data.role,
    dinas_id: parsed.data.dinas_id ?? null,
    must_change_password: true,
    is_active: true,
  });

  if (profErr) {
    return NextResponse.json({ error: profErr.message }, { status: 500 });
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "USER_CREATED",
    targetType: "profiles",
    targetId: created.user.id,
    metadata: { email: parsed.data.email, role: parsed.data.role },
  });

  return NextResponse.json({ id: created.user.id });
}

export async function PATCH(request: Request) {
  const actor = await requireSuperAdmin();
  if (!actor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    id: string;
    role?: string;
    is_active?: boolean;
    dinas_id?: string | null;
  };

  if (!body.id) {
    return NextResponse.json({ error: "ID pengguna wajib diisi." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const updates: Record<string, unknown> = {};
  if (body.role) updates.role = body.role;
  if (typeof body.is_active === "boolean") updates.is_active = body.is_active;
  if ("dinas_id" in body) updates.dinas_id = body.dinas_id ?? null;

  const { error } = await admin
    .from("profiles")
    .update(updates)
    .eq("id", body.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "USER_UPDATED",
    targetType: "profiles",
    targetId: body.id,
    metadata: updates,
  });

  return NextResponse.json({ ok: true });
}
