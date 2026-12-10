import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit";

const baseEventSchema = z.object({
  judul: z.string().trim().min(2, "Judul kegiatan minimal 2 karakter.").max(200),
  deskripsi: z.string().max(4000).optional().default(""),
  mulai: z.string().min(1, "Waktu mulai wajib diisi."),
  selesai: z.string().min(1, "Waktu selesai wajib diisi."),
  lokasi: z.string().max(250).optional().default(""),
  kategori: z.enum(["Akademik", "Kegiatan BEM", "Himpunan/UKM", "Libur", "Lainnya"]),
  dinas_id: z.string().uuid().nullable().optional(),
  link: z.string().max(500).optional().default(""),
  visibility: z.enum(["Publik", "Internal"]),
  status: z.enum(["Draft", "Published"]),
});

const createEventSchema = baseEventSchema.extend({
  kabinet_id: z.string().uuid(),
});

const updateEventSchema = baseEventSchema.extend({
  id: z.string().uuid(),
});

async function requireCalendarManager() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: 503 as const, actor: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: 401 as const, actor: null };

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, role, is_active, dinas_id")
    .eq("id", user.id)
    .maybeSingle();

  if (
    !profile ||
    !profile.is_active ||
    !["SUPER_ADMIN", "INTERNAL"].includes(profile.role)
  ) {
    return { status: 403 as const, actor: null };
  }

  return { status: 200 as const, actor: profile, admin };
}

function authErrorResponse(status: 401 | 403 | 503) {
  return NextResponse.json(
    {
      error:
        status === 401
          ? "Sesi login telah berakhir. Silakan login kembali."
          : status === 503
          ? "Database belum dikonfigurasi."
          : "Anda tidak memiliki izin mengelola Kalender FTI.",
    },
    { status }
  );
}

async function isKabinetWritable(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  kabinetId: string
) {
  const { data: kabinet } = await admin
    .from("kabinets")
    .select("status")
    .eq("id", kabinetId)
    .maybeSingle();

  return Boolean(kabinet && ["Draft", "Aktif"].includes(kabinet.status));
}

function validateDateRange(mulaiRaw: string, selesaiRaw: string) {
  const start = new Date(mulaiRaw);
  const end = new Date(selesaiRaw);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { ok: false as const, error: "Format waktu mulai atau selesai tidak valid." };
  }
  if (end.getTime() < start.getTime()) {
    return {
      ok: false as const,
      error: "Waktu selesai tidak boleh lebih awal dari waktu mulai.",
    };
  }
  return { ok: true as const, startIso: start.toISOString(), endIso: end.toISOString() };
}

function revalidateCalendarViews() {
  revalidateTag("public-content");
  revalidatePath("/layanan/kalender");
  revalidatePath("/admin/kalender");
}

export async function POST(request: Request) {
  const auth = await requireCalendarManager();
  if (!auth.actor || !auth.admin) {
    return authErrorResponse(auth.status);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format payload tidak valid." }, { status: 400 });
  }

  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data kegiatan tidak valid." },
      { status: 400 }
    );
  }

  const dates = validateDateRange(parsed.data.mulai, parsed.data.selesai);
  if (!dates.ok) {
    return NextResponse.json({ error: dates.error }, { status: 400 });
  }

  const { admin, actor } = auth;
  if (!(await isKabinetWritable(admin, parsed.data.kabinet_id))) {
    return NextResponse.json(
      { error: "Kabinet arsip bersifat read-only." },
      { status: 403 }
    );
  }

  const { data: event, error } = await admin
    .from("events")
    .insert({
      kabinet_id: parsed.data.kabinet_id,
      judul: parsed.data.judul,
      deskripsi: parsed.data.deskripsi.trim(),
      mulai: dates.startIso,
      selesai: dates.endIso,
      lokasi: parsed.data.lokasi.trim(),
      kategori: parsed.data.kategori,
      dinas_id: parsed.data.dinas_id ?? null,
      link: parsed.data.link.trim(),
      visibility: parsed.data.visibility,
      status: parsed.data.status,
      created_by: actor.id,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error || !event) {
    return NextResponse.json(
      { error: error?.message || "Gagal menambah kegiatan kalender." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "EVENT_CREATED",
    targetType: "events",
    targetId: event.id,
    metadata: {
      judul: event.judul,
      dinas_id: event.dinas_id,
      visibility: event.visibility,
      status: event.status,
    },
  });

  revalidateCalendarViews();
  return NextResponse.json({ event });
}

export async function PATCH(request: Request) {
  const auth = await requireCalendarManager();
  if (!auth.actor || !auth.admin) {
    return authErrorResponse(auth.status);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format payload tidak valid." }, { status: 400 });
  }

  const parsed = updateEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data kegiatan tidak valid." },
      { status: 400 }
    );
  }

  const dates = validateDateRange(parsed.data.mulai, parsed.data.selesai);
  if (!dates.ok) {
    return NextResponse.json({ error: dates.error }, { status: 400 });
  }

  const { admin, actor } = auth;
  const { data: existing } = await admin
    .from("events")
    .select("id, kabinet_id")
    .eq("id", parsed.data.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
  }

  if (!(await isKabinetWritable(admin, existing.kabinet_id))) {
    return NextResponse.json(
      { error: "Kabinet arsip bersifat read-only." },
      { status: 403 }
    );
  }

  const { data: event, error } = await admin
    .from("events")
    .update({
      judul: parsed.data.judul,
      deskripsi: parsed.data.deskripsi.trim(),
      mulai: dates.startIso,
      selesai: dates.endIso,
      lokasi: parsed.data.lokasi.trim(),
      kategori: parsed.data.kategori,
      dinas_id: parsed.data.dinas_id ?? null,
      link: parsed.data.link.trim(),
      visibility: parsed.data.visibility,
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !event) {
    return NextResponse.json(
      { error: error?.message || "Gagal memperbarui kegiatan kalender." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "EVENT_UPDATED",
    targetType: "events",
    targetId: event.id,
    metadata: {
      judul: event.judul,
      dinas_id: event.dinas_id,
      visibility: event.visibility,
      status: event.status,
    },
  });

  revalidateCalendarViews();
  return NextResponse.json({ event });
}

export async function DELETE(request: Request) {
  const auth = await requireCalendarManager();
  if (!auth.actor || !auth.admin) {
    return authErrorResponse(auth.status);
  }

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id") || "";
  if (!id) {
    try {
      const body = (await request.json()) as { id?: string };
      id = body?.id || "";
    } catch {
      id = "";
    }
  }

  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "ID kegiatan tidak valid." }, { status: 400 });
  }

  const { admin, actor } = auth;
  const { data: existing } = await admin
    .from("events")
    .select("id, kabinet_id, judul")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
  }

  if (!(await isKabinetWritable(admin, existing.kabinet_id))) {
    return NextResponse.json(
      { error: "Kabinet arsip bersifat read-only." },
      { status: 403 }
    );
  }

  const { error } = await admin.from("events").delete().eq("id", existing.id);
  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal menghapus kegiatan." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "EVENT_DELETED",
    targetType: "events",
    targetId: existing.id,
    metadata: { judul: existing.judul },
  });

  revalidateCalendarViews();
  return NextResponse.json({ ok: true });
}
