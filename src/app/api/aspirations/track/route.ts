import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") || "").trim().toUpperCase();

  if (!code || !/^ASP-\d{4}-[A-Z0-9]{4,10}$/.test(code)) {
    return NextResponse.json(
      { error: "Format kode pelacakan tidak valid (contoh: ASP-2026-A1B2C3)." },
      { status: 400 }
    );
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const admin = createSupabaseAdminClient();
  // Return ONLY safe public fields (no ip_hash, internal_notes, attachment_path, or sender name)
  const { data, error } = await admin
    .from("aspirations")
    .select("tracking_code, kategori, subjek, status, public_reply, created_at, updated_at")
    .eq("tracking_code", code)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Kode aspirasi tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ aspiration: data });
}
