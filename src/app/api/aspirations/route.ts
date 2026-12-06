import { NextResponse } from "next/server";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isValidTurnstileKey } from "@/lib/turnstile";

const aspirasiSchema = z.object({
  nama: z.string().max(120).optional().default(""),
  kategori: z.enum([
    "Akademik",
    "Fasilitas",
    "UKT & Beasiswa",
    "Organisasi",
    "Lainnya",
  ]),
  subjek: z.string().min(4, "Subjek minimal 4 karakter").max(200),
  pesan: z.string().min(10, "Pesan minimal 10 karakter").max(5000),
  website: z.string().optional().default(""), // honeypot
  turnstileToken: z.string().optional().default(""),
});

const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || "bem-km-fti-unand-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const code = randomBytes(3).toString("hex").toUpperCase();
  return `ASP-${year}-${code}`;
}

export async function POST(request: Request) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: "Layanan aspirasi belum terhubung ke database." },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const parsed = aspirasiSchema.safeParse({
      nama: String(formData.get("nama") || ""),
      kategori: String(formData.get("kategori") || ""),
      subjek: String(formData.get("subjek") || ""),
      pesan: String(formData.get("pesan") || ""),
      website: String(formData.get("website") || ""),
      turnstileToken: String(formData.get("cf-turnstile-response") || ""),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    // Honeypot check
    if (parsed.data.website.trim().length > 0) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 400 });
    }

    // Cloudflare Turnstile verification (when secret key is configured)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (isValidTurnstileKey(turnstileSecret)) {
      if (!parsed.data.turnstileToken) {
        return NextResponse.json(
          { error: "Verifikasi keamanan Turnstile diperlukan." },
          { status: 400 }
        );
      }
      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: parsed.data.turnstileToken,
          }),
        }
      );
      const verifyJson = (await verifyRes.json()) as { success?: boolean };
      if (!verifyJson.success) {
        return NextResponse.json(
          { error: "Verifikasi anti-spam gagal. Silakan coba lagi." },
          { status: 400 }
        );
      }
    }

    const admin = createSupabaseAdminClient();

    // Rate limit by hashed IP (5 requests per 15 minutes)
    const forwarded = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const clientIp = forwarded.split(",")[0].trim();
    const ipHash = hashIp(clientIp);
    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();

    const { count: recentCount } = await admin
      .from("aspirations")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", fifteenMinAgo);

    if ((recentCount ?? 0) >= 5) {
      return NextResponse.json(
        {
          error:
            "Batas pengiriman tercapai. Silakan tunggu 15 menit sebelum mengirim aspirasi lagi.",
        },
        { status: 429 }
      );
    }

    // Find active kabinet
    const { data: activeKabinet } = await admin
      .from("kabinets")
      .select("id")
      .eq("status", "Aktif")
      .single();

    if (!activeKabinet) {
      return NextResponse.json(
        { error: "Belum ada kabinet aktif yang menerima aspirasi." },
        { status: 400 }
      );
    }

    // Optional attachment upload to private bucket
    let attachmentPath: string | null = null;
    const attachment = formData.get("attachment");
    if (attachment instanceof File && attachment.size > 0) {
      if (!ALLOWED_ATTACHMENT_TYPES.has(attachment.type)) {
        return NextResponse.json(
          { error: "Lampiran harus berupa JPG, PNG, WebP, atau PDF." },
          { status: 400 }
        );
      }
      if (attachment.size > MAX_ATTACHMENT_BYTES) {
        return NextResponse.json(
          { error: "Ukuran lampiran maksimal 5 MB." },
          { status: 400 }
        );
      }

      const ext =
        attachment.type === "application/pdf"
          ? "pdf"
          : attachment.type === "image/png"
          ? "png"
          : attachment.type === "image/webp"
          ? "webp"
          : "jpg";
      const filePath = `${activeKabinet.id}/${randomUUID()}.${ext}`;
      const buffer = Buffer.from(await attachment.arrayBuffer());

      const { error: uploadErr } = await admin.storage
        .from("aspirasi-attachments")
        .upload(filePath, buffer, {
          contentType: attachment.type,
          upsert: false,
        });

      if (uploadErr) {
        return NextResponse.json(
          { error: "Gagal mengunggah lampiran." },
          { status: 500 }
        );
      }
      attachmentPath = filePath;
    }

    const trackingCode = generateTrackingCode();
    const { error: insertErr } = await admin.from("aspirations").insert({
      kabinet_id: activeKabinet.id,
      tracking_code: trackingCode,
      nama: parsed.data.nama.trim() || "Anonim",
      kategori: parsed.data.kategori,
      subjek: parsed.data.subjek.trim(),
      pesan: parsed.data.pesan.trim(),
      attachment_path: attachmentPath,
      status: "Baru",
      ip_hash: ipHash,
    });

    if (insertErr) {
      return NextResponse.json(
        { error: "Gagal menyimpan aspirasi. Silakan coba lagi." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      tracking_code: trackingCode,
      message: "Aspirasi berhasil dikirim.",
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
