/**
 * Script Seed & Sinkronisasi Akun Pengurus (1 akun per role) ke Supabase Auth + public.profiles.
 * Jalankan: node scripts/seed-users.mjs
 * Tidak ada password yang di-hardcode di dalam script ini.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Error: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env.local."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const [{ data: existingList, error: listErr }, { data: dinasRows }] =
    await Promise.all([
      supabase.auth.admin.listUsers(),
      supabase.from("dinas_biro").select("id, slug"),
    ]);

  if (listErr) {
    console.error("Gagal membaca auth.users:", listErr.message);
    process.exit(1);
  }

  const dinasBySlug = new Map(
    (dinasRows ?? []).map((d) => [String(d.slug || "").toLowerCase(), d.id])
  );
  const existingUsers = existingList?.users ?? [];

  const accounts = [
    {
      email: (
        process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@bemftiunand.com"
      ).trim(),
      password: process.env.SEED_SUPER_ADMIN_PASSWORD || "",
      full_name: "Super Admin",
      role: "SUPER_ADMIN",
      dinas_id: null,
    },
    {
      email: (process.env.SEED_EDITOR_EMAIL || "editor@bemftiunand.com").trim(),
      password: process.env.SEED_EDITOR_PASSWORD || "",
      full_name: "Editor Konten Medinkraf",
      role: "EDITOR_KONTEN",
      dinas_id: null,
    },
    {
      email: (
        process.env.SEED_ASPIRASI_EMAIL || "aspirasi@bemftiunand.com"
      ).trim(),
      password: process.env.SEED_ASPIRASI_PASSWORD || "",
      full_name: "Pengelola Aspirasi Adkesma",
      role: "ASPIRASI_VIEWER",
      dinas_id: dinasBySlug.get("adkesma") ?? null,
    },
    {
      email: (
        process.env.SEED_INTERNAL_EMAIL || "internal@bemftiunand.com"
      ).trim(),
      password: process.env.SEED_INTERNAL_PASSWORD || "",
      full_name: "Pengurus Dinas Internal",
      role: "INTERNAL",
      dinas_id: dinasBySlug.get("internal") ?? null,
    },
  ];

  for (const acc of accounts) {
    const existing = existingUsers.find(
      (u) => (u.email || "").toLowerCase() === acc.email.toLowerCase()
    );

    let userId = existing?.id;

    if (!userId) {
      if (!acc.password) {
        console.warn(
          `Melewati ${acc.email} (${acc.role}): user belum ada di auth.users dan password belum diisi di env.`
        );
        continue;
      }
      const { data, error } = await supabase.auth.admin.createUser({
        email: acc.email,
        password: acc.password,
        email_confirm: true,
        user_metadata: { full_name: acc.full_name },
      });
      if (error) {
        console.error(`Gagal membuat user ${acc.email}:`, error.message);
        continue;
      }
      userId = data.user.id;
      console.log(`✓ User Auth dibuat: ${acc.email} (${acc.role})`);
    } else {
      if (!existing.email_confirmed_at) {
        await supabase.auth.admin.updateUserById(userId, {
          email_confirm: true,
        });
      }
      console.log(`✓ User Auth ditemukan: ${acc.email} (${acc.role})`);
    }

    const { error: profErr } = await supabase.from("profiles").upsert(
      {
        id: userId,
        email: acc.email,
        full_name: acc.full_name,
        role: acc.role,
        dinas_id: acc.dinas_id,
        must_change_password: false,
        is_active: true,
      },
      { onConflict: "id" }
    );

    if (profErr) {
      console.error(`Gagal upsert profil ${acc.email}:`, profErr.message);
    } else {
      console.log(`  → Profil aktif disinkronkan di public.profiles`);
    }
  }

  const { data: finalProfiles, error: finalErr } = await supabase
    .from("profiles")
    .select("email, role, is_active, dinas_id")
    .order("role", { ascending: true });

  if (finalErr) {
    console.error("Gagal verifikasi akhir profiles:", finalErr.message);
    process.exit(1);
  }

  console.log("\nRingkasan public.profiles saat ini:");
  for (const p of finalProfiles ?? []) {
    console.log(
      `- ${p.email} | role=${p.role} | is_active=${p.is_active} | dinas_id=${p.dinas_id ?? "null"}`
    );
  }
}

main().catch((err) => {
  console.error("Seed users error:", err);
  process.exit(1);
});
