/**
 * Script Seed Data Lengkap Kabinet Vismayakriya ke Supabase:
 * - 10 Dinas & Biro (deskripsi, visi, misi, ikon, banner)
 * - 65 Program Kerja resmi (seluruh dinas/biro)
 * - 78 Pengurus (4 Kabinet Inti + 20 Kadin/Sekdin + 54 Bendahara/Staf)
 * - Tabel opsional migrasi 004 (dinas_photos, organisasi, tentang_filosofi) jika sudah ada
 *
 * Jalankan: node scripts/seed-vismayakriya.mjs
 */
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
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

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push("/" + path.relative("public", full).replace(/\\/g, "/"));
    }
  }
  return results;
}

const allAssets = walkFiles("public/vismayakriya");
const staffAssets = allAssets.filter((p) => p.includes("/staff release/"));
const pressAssets = allAssets.filter((p) =>
  p.includes("/Foto bersama Press Release/")
);
const intiAssets = allAssets.filter((p) => p.includes("/press release/Inti_"));
const logoAssets = allAssets.filter((p) => p.includes("/logo/"));

function norm(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\.webp$|\.png$/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findStaffPhoto(deptSlug, name, legacyImg) {
  if (legacyImg && !legacyImg.startsWith("/src/")) {
    const clean = legacyImg.replace(/^\/+/, "/");
    if (fs.existsSync("public" + clean)) return clean;
  }
  const baseName = legacyImg ? path.basename(legacyImg) : "";
  const baseNorm = norm(baseName);
  const nameNorm = norm(name);
  const folderHint = deptSlug === "sosmasling" ? "sosmas" : deptSlug.toLowerCase();

  const deptFiles = staffAssets.filter((p) =>
    p.toLowerCase().includes(`/staff release/${folderHint}/`)
  );
  for (const p of deptFiles) {
    if (norm(path.basename(p)) === baseNorm) return p;
  }
  for (const p of deptFiles) {
    if (norm(path.basename(p)).includes(nameNorm)) return p;
  }
  const tokens = name
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter((t) => t.length >= 3);
  let best = null;
  let bestScore = 0;
  for (const p of deptFiles) {
    const fn = path.basename(p).toLowerCase();
    const score = tokens.filter((t) => fn.includes(t)).length;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best || "";
}

function findPressPhoto(deptSlug) {
  const hint = deptSlug.toLowerCase();
  return (
    pressAssets.find((p) => {
      const b = path.basename(p).toLowerCase();
      if (hint === "eksternal")
        return b.includes("ekternal") || b.includes("eksternal");
      return b.includes(hint);
    }) || ""
  );
}

function findLogoPhoto(deptSlug) {
  const hint = deptSlug.toLowerCase();
  return (
    logoAssets.find((p) => path.basename(p).toLowerCase().startsWith(hint)) ||
    ""
  );
}

function mapStatus(raw) {
  const s = String(raw || "").toLowerCase();
  if (
    s.includes("selesai") ||
    s.includes("sukses") ||
    s.includes("terlaksana")
  ) {
    return "Terlaksana";
  }
  if (s.includes("progress") || s.includes("berjalan")) {
    return "Berjalan";
  }
  return "Akan Datang";
}

function isSchemaMissingError(error) {
  if (!error) return false;
  const msg = String(error.message || "").toLowerCase();
  return (
    msg.includes("does not exist") ||
    msg.includes("schema cache") ||
    msg.includes("could not find")
  );
}

// Muat data resmi dari legacy/data/VismayaKriya/
const deptSrc = fs
  .readFileSync("legacy/data/VismayaKriya/departments.js", "utf-8")
  .replace(/export const departmentsData\s*=/, "globalThis.departmentsData =");
const orgSrc = fs
  .readFileSync("legacy/data/VismayaKriya/organization.js", "utf-8")
  .replace(/^import .*$/gm, "")
  .replace(/export const cabinetInfo\s*=/, "globalThis.cabinetInfo =");
const progSrc = fs
  .readFileSync("legacy/data/VismayaKriya/programs.js", "utf-8")
  .replace(/export const programsData\s*=/, "globalThis.programsData =");
const ormawaSrc = fs
  .readFileSync("legacy/data/VismayaKriya/ormawa.js", "utf-8")
  .replace(/export const ormawaData\s*=/, "globalThis.ormawaData =");

vm.runInThisContext(deptSrc);
vm.runInThisContext(orgSrc);
vm.runInThisContext(progSrc);
vm.runInThisContext(ormawaSrc);

async function main() {
  // 1. Cari kabinet Vismayakriya atau kabinet Aktif
  let { data: kabinet, error: kabErr } = await supabase
    .from("kabinets")
    .select("*")
    .eq("slug", "vismayakriya")
    .maybeSingle();

  if (!kabinet) {
    const res = await supabase
      .from("kabinets")
      .select("*")
      .eq("status", "Aktif")
      .maybeSingle();
    kabinet = res.data;
    kabErr = res.error;
  }

  if (kabErr || !kabinet) {
    console.error(
      "Kabinet Vismayakriya belum ditemukan di tabel kabinets. Jalankan SQL schema & seed awal (001_schema.sql + 003_seed_vismayakriya.sql atau RESET_AND_SETUP.sql) terlebih dahulu.",
      kabErr?.message || ""
    );
    process.exit(1);
  }

  const kabinetId = kabinet.id;
  console.log(`Menyinkronkan data untuk kabinet: ${kabinet.nama} (${kabinetId})`);

  // 2. Sinkronkan 10 Dinas & Biro
  const { data: existingDinas } = await supabase
    .from("dinas_biro")
    .select("*")
    .eq("kabinet_id", kabinetId);

  const dinasMapBySlug = new Map(
    (existingDinas ?? []).map((d) => [String(d.slug || "").toLowerCase(), d])
  );

  const DINAS_ORDER = [
    "audkes",
    "kso",
    "adkesma",
    "eksternal",
    "internal",
    "kastrat",
    "medinkraf",
    "psdm",
    "ristek",
    "sosmasling",
  ];

  // Cek apakah kolom 004 pada dinas_biro tersedia
  const probeDinas004 = await supabase
    .from("dinas_biro")
    .select("cover_caption, cover_periode")
    .limit(1);
  const hasDinas004Cols = !isSchemaMissingError(probeDinas004.error);

  let dinasUpdated = 0;
  for (let i = 0; i < DINAS_ORDER.length; i++) {
    const slug = DINAS_ORDER[i];
    const d = globalThis.departmentsData.find(
      (item) => item.slug.toLowerCase() === slug
    );
    if (!d) continue;

    const existing = dinasMapBySlug.get(slug);
    const l0 = d.leaders?.[0]?.name || "";
    const l1 = d.leaders?.[1]?.name || "";

    const corePayload = {
      kabinet_id: kabinetId,
      slug,
      nama: d.name.trim(),
      nama_singkat: d.shortName.trim(),
      jenis: d.type === "Biro" ? "Biro" : "Dinas",
      subjudul: (d.summary || "").trim(),
      deskripsi: (d.description || "").trim(),
      visi: (d.vision || "").trim(),
      misi: (d.missions || []).map((m) => String(m).trim()),
      ikon_url: existing?.ikon_url || findLogoPhoto(slug),
      banner_url: findPressPhoto(slug) || existing?.banner_url || "",
      ketua_nama: l0,
      wakil_nama: l1,
      urutan: i + 1,
      is_published: true,
    };

    const fullPayload = hasDinas004Cols
      ? {
          ...corePayload,
          cover_caption:
            d.galleryImages?.[0]?.title ||
            `Foto Press Release Bersama Pengurus & Staf ${d.shortName}`,
          cover_periode: d.galleryImages?.[0]?.date || "Periode 2026",
        }
      : corePayload;

    if (existing) {
      const { error } = await supabase
        .from("dinas_biro")
        .update(fullPayload)
        .eq("id", existing.id);
      if (error) {
        console.error(`Gagal update dinas ${slug}:`, error.message);
      } else {
        dinasUpdated++;
      }
    } else {
      const { data: inserted, error } = await supabase
        .from("dinas_biro")
        .insert(fullPayload)
        .select("*")
        .single();
      if (error) {
        console.error(`Gagal insert dinas ${slug}:`, error.message);
      } else if (inserted) {
        dinasMapBySlug.set(slug, inserted);
        dinasUpdated++;
      }
    }
  }
  console.log(`✓ Dinas & Biro disinkronkan: ${dinasUpdated}/10`);

  // 3. Sinkronkan seluruh 65 Program Kerja
  await supabase
    .from("programs")
    .delete()
    .eq("kabinet_id", kabinetId)
    .eq("slug", "fti-hackathon");

  const probeProker004 = await supabase
    .from("programs")
    .select("kategori, tags, objectives, activity_format, target_audience")
    .limit(1);
  const hasProker004Cols = !isSchemaMissingError(probeProker004.error);

  const prokerPayloads = globalThis.programsData.map((p) => {
    const dinasSlug = String(p.departmentSlug || "").toLowerCase();
    const dinasRow = dinasMapBySlug.get(dinasSlug);
    const core = {
      kabinet_id: kabinetId,
      dinas_id: dinasRow?.id ?? null,
      nama: p.title,
      slug: p.id,
      deskripsi: p.description || p.summary || "",
      tanggal: p.date || "",
      lokasi: p.location || "",
      status: mapStatus(p.status),
      dokumentasi_url: "",
      is_featured: Boolean(p.featured),
      is_published: true,
    };
    if (!hasProker004Cols) return core;
    return {
      ...core,
      kategori: p.category || "Umum",
      tags: p.tags || [],
      objectives: p.objectives || [],
      activity_format: p.activityFormat || "",
      target_audience: p.targetAudience || "",
    };
  });

  const { error: prokerErr } = await supabase
    .from("programs")
    .upsert(prokerPayloads, { onConflict: "kabinet_id,slug" });

  if (prokerErr) {
    console.error("Gagal upsert program kerja:", prokerErr.message);
    process.exit(1);
  }
  console.log(`✓ Program Kerja disinkronkan: ${prokerPayloads.length} proker`);

  // 4. Sinkronkan 78 Pengurus (4 Kabinet Inti + 74 Kadin/Sekdin/Staf)
  const probeStaff004 = await supabase
    .from("staff")
    .select("core_group, prodi, role_level")
    .limit(1);
  const hasStaff004Cols = !isSchemaMissingError(probeStaff004.error);

  const { data: existingStaff } = await supabase
    .from("staff")
    .select("id, nama, dinas_id, is_kabinet_inti")
    .eq("kabinet_id", kabinetId);

  const existingByKey = new Map(
    (existingStaff ?? []).map((s) => [
      `${s.dinas_id || "inti"}::${String(s.nama || "").trim().toLowerCase()}`,
      s.id,
    ])
  );

  const leaders = globalThis.cabinetInfo.leaders;
  const staffRecords = [];

  const intiSeed = [
    {
      group: "gubernur",
      urutan: 1,
      data: leaders.governor,
    },
    {
      group: "wakil",
      urutan: 2,
      data: leaders.viceGovernor,
    },
    {
      group: "sekretariat",
      urutan: 3,
      data: leaders.secretariat,
    },
    {
      group: "keuangan",
      urutan: 4,
      data: leaders.finance,
    },
  ];

  for (const item of intiSeed) {
    const baseName = path.basename(item.data.image);
    const realAsset =
      intiAssets.find(
        (p) => path.basename(p).toLowerCase() === baseName.toLowerCase()
      ) || "";
    const jurusan = item.data.jurusan.trim();
    const core = {
      kabinet_id: kabinetId,
      dinas_id: null,
      nama: item.data.name.trim(),
      jabatan: item.data.title.trim(),
      jurusan,
      angkatan: String(item.data.angkatan || "")
        .replace(/^Angkatan\s+/i, "")
        .trim(),
      foto_url: realAsset,
      instagram_url: item.data.socials?.instagram || "",
      linkedin_url: item.data.socials?.linkedin || "",
      is_kabinet_inti: true,
      urutan: item.urutan,
      is_published: true,
    };
    const payload = hasStaff004Cols
      ? {
          ...core,
          core_group: item.group,
          prodi: jurusan,
          role_level: "pimpinan",
        }
      : core;
    staffRecords.push({
      key: `inti::${core.nama.toLowerCase()}`,
      payload,
    });
  }

  for (const slug of DINAS_ORDER) {
    const d = globalThis.departmentsData.find(
      (item) => item.slug.toLowerCase() === slug
    );
    const dinasRow = dinasMapBySlug.get(slug);
    if (!d || !dinasRow) continue;

    const combined = [
      ...(d.leaders || []).map((m) => ({ ...m, role_level: "pimpinan" })),
      ...(d.staff || []).map((m) => ({ ...m, role_level: "fungsionaris" })),
    ];

    combined.forEach((m, idx) => {
      const jurusan = (m.jurusan || "").trim();
      const nama = m.name.trim();
      const core = {
        kabinet_id: kabinetId,
        dinas_id: dinasRow.id,
        nama,
        jabatan: (m.role || `Staf ${d.shortName}`).trim(),
        jurusan,
        angkatan: String(m.angkatan || "")
          .replace(/^Angkatan\s+/i, "")
          .trim(),
        foto_url: findStaffPhoto(slug, nama, m.image),
        instagram_url: m.socials?.instagram || "",
        linkedin_url: m.socials?.linkedin || "",
        is_kabinet_inti: false,
        urutan: idx + 1,
        is_published: true,
      };
      const payload = hasStaff004Cols
        ? {
            ...core,
            core_group: "",
            prodi: jurusan,
            role_level: m.role_level,
          }
        : core;
      staffRecords.push({
        key: `${dinasRow.id}::${nama.toLowerCase()}`,
        payload,
      });
    });
  }

  let staffSynced = 0;
  const toInsert = [];
  for (const rec of staffRecords) {
    const existingId = existingByKey.get(rec.key);
    if (existingId) {
      const { error } = await supabase
        .from("staff")
        .update(rec.payload)
        .eq("id", existingId);
      if (error) {
        console.error(`Gagal update staf ${rec.payload.nama}:`, error.message);
      } else {
        staffSynced++;
      }
    } else {
      toInsert.push(rec.payload);
    }
  }

  if (toInsert.length > 0) {
    const { data: insertedStaff, error: insErr } = await supabase
      .from("staff")
      .insert(toInsert)
      .select("id");
    if (insErr) {
      console.error("Gagal insert staf:", insErr.message);
      process.exit(1);
    }
    staffSynced += (insertedStaff ?? []).length;
  }
  console.log(`✓ Pengurus & Staf disinkronkan: ${staffSynced}/${staffRecords.length}`);

  // 5. Tabel tambahan dari migrasi 004 (jika sudah dibuat di DB)
  let needs004Sql = !(hasDinas004Cols && hasProker004Cols && hasStaff004Cols);

  // 5a. dinas_photos
  const probePhotos = await supabase.from("dinas_photos").select("id").limit(1);
  if (isSchemaMissingError(probePhotos.error)) {
    needs004Sql = true;
    console.log("ℹ Tabel dinas_photos belum ada (membutuhkan 004_restore_frontend_extras.sql).");
  } else {
    const { data: existingPhotos } = await supabase
      .from("dinas_photos")
      .select("dinas_id")
      .eq("kabinet_id", kabinetId);
    const hasPhotoForDinas = new Set(
      (existingPhotos ?? []).map((p) => p.dinas_id)
    );
    const newPhotos = [];
    for (const slug of DINAS_ORDER) {
      const dinasRow = dinasMapBySlug.get(slug);
      const d = globalThis.departmentsData.find(
        (item) => item.slug.toLowerCase() === slug
      );
      if (!dinasRow || !d || hasPhotoForDinas.has(dinasRow.id)) continue;
      const img = findPressPhoto(slug);
      if (!img) continue;
      newPhotos.push({
        kabinet_id: kabinetId,
        dinas_id: dinasRow.id,
        image_url: img,
        caption:
          d.galleryImages?.[0]?.title ||
          `Foto Press Release Bersama Pengurus & Staf ${d.shortName}`,
        periode_label: d.galleryImages?.[0]?.date || "Periode 2026",
        urutan: 1,
      });
    }
    if (newPhotos.length > 0) {
      await supabase.from("dinas_photos").insert(newPhotos);
    }
    console.log(`✓ Tabel dinas_photos siap (${existingPhotos?.length ?? 0} ada, +${newPhotos.length} ditambahkan)`);
  }

  // 5b. organisasi (Himpunan & UKM)
  const probeOrg = await supabase.from("organisasi").select("id").limit(1);
  if (isSchemaMissingError(probeOrg.error)) {
    needs004Sql = true;
    console.log("ℹ Tabel organisasi belum ada (membutuhkan 004_restore_frontend_extras.sql).");
  } else {
    const orgPayloads = globalThis.ormawaData.map((o, idx) => ({
      kabinet_id: kabinetId,
      slug: o.id,
      tipe: o.type === "UKM" ? "UKM" : "Himpunan",
      nama: o.shortName,
      nama_lengkap: o.name,
      departemen: o.scope || "",
      deskripsi: o.description || "",
      logo_url: o.logo || "",
      visi: o.vision || "",
      misi: o.missions || [],
      instagram_url: o.socials?.instagram || "",
      linkedin_url: o.socials?.linkedin || "",
      sort_order: idx + 1,
      is_published: true,
    }));
    const { error: orgErr } = await supabase
      .from("organisasi")
      .upsert(orgPayloads, { onConflict: "kabinet_id,slug" });
    if (orgErr) {
      console.error("Gagal upsert organisasi:", orgErr.message);
    } else {
      console.log(`✓ Tabel organisasi (Himpunan & UKM) disinkronkan: ${orgPayloads.length}`);
    }
  }

  // 5c. tentang_filosofi
  const probeFil = await supabase.from("tentang_filosofi").select("id").limit(1);
  if (isSchemaMissingError(probeFil.error)) {
    needs004Sql = true;
    console.log("ℹ Tabel tentang_filosofi belum ada (membutuhkan 004_restore_frontend_extras.sql).");
  } else {
    const { data: existingFil } = await supabase
      .from("tentang_filosofi")
      .select("id")
      .eq("kabinet_id", kabinetId);
    if (!existingFil || existingFil.length === 0) {
      const filPayloads = (globalThis.cabinetInfo.philosophy?.symbolism || []).map(
        (sym, idx) => ({
          kabinet_id: kabinetId,
          judul: sym.element,
          isi: sym.meaning,
          sort_order: idx + 1,
        })
      );
      if (filPayloads.length > 0) {
        await supabase.from("tentang_filosofi").insert(filPayloads);
      }
      console.log(`✓ Tabel tentang_filosofi diisi: ${filPayloads.length}`);
    } else {
      console.log(`✓ Tabel tentang_filosofi sudah terisi (${existingFil.length} item)`);
    }
  }

  if (needs004Sql) {
    console.log(
      "\nCATATAN: Sebagian tabel/kolom ekstra dari migrasi 004 belum ada di Supabase. Jalankan supabase/migrations/004_restore_frontend_extras.sql di Supabase SQL Editor untuk mengaktifkan seluruh kolom ekstra & tabel organisasi/filosofi/dinas_photos."
    );
  } else {
    console.log("\nSELURUH DATA & SKEMA SUDAH 100% SINKRON!");
  }
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
