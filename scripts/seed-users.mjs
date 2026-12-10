/**
 * Script Seed Akun Pengurus (1 akun per role) dari environment variables.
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
  console.error("Error: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const accounts = [
  {
    email: process.env.SEED_SUPER_ADMIN_EMAIL,
    password: process.env.SEED_SUPER_ADMIN_PASSWORD,
    full_name: "Super Admin BEM KM FTI",
    role: "SUPER_ADMIN",
    dinas_id: null,
  },
  {
    email: process.env.SEED_EDITOR_EMAIL,
    password: process.env.SEED_EDITOR_PASSWORD,
    full_name: "Editor Konten Medinkraf",
    role: "EDITOR_KONTEN",
    dinas_id: null,
  },
  {
    email: process.env.SEED_ASPIRASI_EMAIL,
    password: process.env.SEED_ASPIRASI_PASSWORD,
    full_name: "Pengelola Aspirasi Adkesma",
    role: "ASPIRASI_VIEWER",
    dinas_id: "22222222-2222-4222-8222-222222222203",
  },
  {
    email: process.env.SEED_INTERNAL_EMAIL,
    password: process.env.SEED_INTERNAL_PASSWORD,
    full_name: "Pengurus Dinas Internal",
    role: "INTERNAL",
    dinas_id: "22222222-2222-4222-8222-222222222205",
  },
];

for (const acc of accounts) {
  if (!acc.email || !acc.password) {
    console.warn(`Melewati role ${acc.role}: email/password belum diisi di env.`);
    continue;
  }

  const { data: existingList } = await supabase.auth.admin.listUsers();
  const existing = existingList?.users?.find((u) => u.email === acc.email);

  let userId = existing?.id;

  if (!userId) {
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
    console.log(`User dibuat: ${acc.email} (${acc.role})`);
  } else {
    console.log(`User sudah ada: ${acc.email} (${acc.role})`);
  }

  const { error: profErr } = await supabase.from("profiles").upsert({
    id: userId,
    email: acc.email,
    full_name: acc.full_name,
    role: acc.role,
    dinas_id: acc.dinas_id,
    must_change_password: false,
    is_active: true,
  });

  if (profErr) {
    console.error(`Gagal upsert profil ${acc.email}:`, profErr.message);
  }
}

console.log("Selesai seed akun pengurus.");
