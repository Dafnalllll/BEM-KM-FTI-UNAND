import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit";

const updateAspirationSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["Baru", "Diproses", "Ditindaklanjuti", "Selesai", "Ditolak"]),
  assigned_dinas_id: z.string().uuid().nullable().optional(),
  internal_notes: z.string().max(4000).optional().default(""),
  public_reply: z.string().max(4000).optional().default(""),
});

async function requireAspirasiManager() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: 503 as const, actor: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: 401 as const, actor: null };

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (
    !profile ||
    !profile.is_active ||
    !["SUPER_ADMIN", "ASPIRASI_VIEWER"].includes(profile.role)
  ) {
    return { status: 403 as const, actor: null };
  }

  return { status: 200 as const, actor: profile, admin };
}

export async function PATCH(request: Request) {
  const auth = await requireAspirasiManager();
  if (!auth.actor || !auth.admin) {
    return NextResponse.json(
      {
        error:
          auth.status === 401
            ? "Sesi login telah berakhir. Silakan login kembali."
            : auth.status === 503
            ? "Database belum dikonfigurasi."
            : "Anda tidak memiliki izin mengelola aspirasi.",
      },
      { status: auth.status }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format payload tidak valid." }, { status: 400 });
  }

  const parsed = updateAspirationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data tindak lanjut tidak valid." },
      { status: 400 }
    );
  }

  const { admin, actor } = auth;
  const { data: existing } = await admin
    .from("aspirations")
    .select("id, kabinet_id")
    .eq("id", parsed.data.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Aspirasi tidak ditemukan." }, { status: 404 });
  }

  const { data: kabinet } = await admin
    .from("kabinets")
    .select("status")
    .eq("id", existing.kabinet_id)
    .maybeSingle();

  if (!kabinet || !["Draft", "Aktif"].includes(kabinet.status)) {
    return NextResponse.json(
      { error: "Kabinet arsip bersifat read-only." },
      { status: 403 }
    );
  }

  const { data: updated, error } = await admin
    .from("aspirations")
    .update({
      status: parsed.data.status,
      assigned_dinas_id: parsed.data.assigned_dinas_id ?? null,
      internal_notes: parsed.data.internal_notes ?? "",
      public_reply: parsed.data.public_reply ?? "",
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Gagal memperbarui tindak lanjut aspirasi." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "ASPIRATION_UPDATED",
    targetType: "aspirations",
    targetId: updated.id,
    metadata: {
      status: updated.status,
      assigned_dinas_id: updated.assigned_dinas_id,
    },
  });

  revalidatePath("/admin/aspirasi");
  return NextResponse.json({ aspiration: updated });
}
