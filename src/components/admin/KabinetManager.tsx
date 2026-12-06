"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckCircle2, Archive, AlertTriangle } from "lucide-react";
import type { PublicKabinet } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function KabinetManager({
  kabinets,
  isSuperAdmin,
}: {
  kabinets: PublicKabinet[];
  isSuperAdmin: boolean;
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [nama, setNama] = useState("");
  const [slug, setSlug] = useState("");
  const [periode, setPeriode] = useState("");
  const [tagline, setTagline] = useState("");
  const [sourceKabinetId, setSourceKabinetId] = useState(kabinets[0]?.id ?? "");
  const [copyDinas, setCopyDinas] = useState(true);
  const [copyTheme, setCopyTheme] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmActivate, setConfirmActivate] = useState<PublicKabinet | null>(null);

  const handleNameChange = (val: string) => {
    setNama(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: created, error } = await supabase
        .from("kabinets")
        .insert({
          nama: nama.trim(),
          slug: slug.trim(),
          periode: periode.trim(),
          tagline: tagline.trim(),
          status: "Draft",
        })
        .select("id")
        .single();

      if (error || !created) {
        setMessage(`Gagal membuat kabinet: ${error?.message ?? "Unknown error"}`);
        return;
      }

      if (copyTheme && sourceKabinetId) {
        const { data: srcTheme } = await supabase
          .from("cabinet_themes")
          .select("*")
          .eq("kabinet_id", sourceKabinetId)
          .maybeSingle();

        if (srcTheme) {
          const { kabinet_id: _k, updated_at: _u, ...themeRest } = srcTheme;
          await supabase.from("cabinet_themes").insert({
            ...themeRest,
            kabinet_id: created.id,
          });
        } else {
          await supabase.from("cabinet_themes").insert({ kabinet_id: created.id });
        }
      } else {
        await supabase.from("cabinet_themes").insert({ kabinet_id: created.id });
      }

      if (copyDinas && sourceKabinetId) {
        const { data: srcDinas } = await supabase
          .from("dinas_biro")
          .select("slug, nama, nama_singkat, jenis, subjudul, deskripsi, visi, misi, ikon_url, urutan, is_published")
          .eq("kabinet_id", sourceKabinetId);

        if (srcDinas && srcDinas.length > 0) {
          await supabase.from("dinas_biro").insert(
            srcDinas.map((d) => ({
              ...d,
              kabinet_id: created.id,
            }))
          );
        }
      }

      await supabase.from("site_settings").insert({ kabinet_id: created.id });

      document.cookie = `admin_kabinet_id=${created.id}; path=/; max-age=2592000; SameSite=Lax`;
      setShowCreate(false);
      setNama("");
      setSlug("");
      setPeriode("");
      setTagline("");
      setMessage("Kabinet baru berhasil dibuat dalam status Draft.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (target: PublicKabinet) => {
    setLoading(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      // Archive current Aktif kabinet first, then activate target
      await supabase
        .from("kabinets")
        .update({ status: "Arsip" })
        .eq("status", "Aktif")
        .neq("id", target.id);

      const { error } = await supabase
        .from("kabinets")
        .update({ status: "Aktif" })
        .eq("id", target.id);

      if (error) {
        setMessage(`Gagal mengaktifkan kabinet: ${error.message}`);
        return;
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setConfirmActivate(null);
      setMessage(`${target.nama} sekarang menjadi kabinet Aktif di situs publik.`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (target: PublicKabinet) => {
    if (!confirm(`Arsipkan ${target.nama}? Konten akan menjadi baca-saja.`)) return;
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("kabinets")
        .update({ status: "Arsip" })
        .eq("id", target.id);

      if (error) {
        setMessage(`Gagal mengarsipkan: ${error.message}`);
        return;
      }
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setMessage(`${target.nama} telah diarsipkan.`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Manajemen Kabinet
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Buat kabinet baru untuk periode berikutnya, aktifkan, atau arsipkan kabinet lama.
          </p>
        </div>
        {isSuperAdmin && (
          <Button onClick={() => setShowCreate((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            Buat Kabinet Baru
          </Button>
        )}
      </div>

      {message && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {message}
        </div>
      )}

      {showCreate && isSuperAdmin && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            Buat Kabinet Baru
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nama Kabinet</label>
                <Input
                  required
                  value={nama}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Contoh: Kabinet Cakrawala"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Slug URL</label>
                <Input
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="kabinet-cakrawala"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Periode</label>
                <Input
                  required
                  value={periode}
                  onChange={(e) => setPeriode(e.target.value)}
                  placeholder="2026/2027"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Tagline</label>
                <Input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Tagline singkat kabinet"
                />
              </div>
            </div>

            {kabinets.length > 0 && (
              <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-page-bg)] p-4 space-y-3">
                <p className="text-sm font-medium text-[var(--color-heading)]">
                  Salin Struktur Awal (Opsional)
                </p>
                <select
                  value={sourceKabinetId}
                  onChange={(e) => setSourceKabinetId(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  {kabinets.map((k) => (
                    <option key={k.id} value={k.id}>
                      Salin dari: {k.nama} ({k.periode})
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-5 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={copyDinas}
                      onChange={(e) => setCopyDinas(e.target.checked)}
                    />
                    Salin daftar Dinas &amp; Biro (tanpa staf/proker/galeri)
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={copyTheme}
                      onChange={(e) => setCopyTheme(e.target.checked)}
                    />
                    Salin pengaturan tampilan/tema
                  </label>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan Kabinet Draft"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreate(false)}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {confirmActivate && (
        <Card className="border-amber-300 bg-amber-50 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-950">
                Konfirmasi Aktivasi Kabinet
              </h3>
              <p className="text-sm text-amber-900 mt-1">
                Mengaktifkan <strong>{confirmActivate.nama}</strong> akan otomatis mengarsipkan kabinet yang sedang aktif saat ini (konten kabinet lama menjadi read-only) dan menampilkan {confirmActivate.nama} di halaman utama situs publik.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              disabled={loading}
              onClick={() => handleActivate(confirmActivate)}
            >
              Ya, Aktifkan Sekarang
            </Button>
            <Button
              variant="outline"
              onClick={() => setConfirmActivate(null)}
            >
              Batal
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {kabinets.map((k) => (
          <Card key={k.id} className="flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge
                  variant={
                    k.status === "Aktif"
                      ? "success"
                      : k.status === "Draft"
                      ? "accent"
                      : "outline"
                  }
                >
                  {k.status}
                </Badge>
                <span className="text-xs text-[var(--color-body)]">
                  Periode {k.periode}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[var(--color-heading)]">
                {k.nama}
              </h2>
              <p className="text-xs text-[var(--color-body)] mt-0.5">
                /{k.slug}
              </p>
              {k.tagline && (
                <p className="text-sm text-[var(--color-body)] mt-2">
                  {k.tagline}
                </p>
              )}
            </div>

            {isSuperAdmin && (
              <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--color-card-border)]">
                {k.status !== "Aktif" && (
                  <Button
                    size="sm"
                    onClick={() => setConfirmActivate(k)}
                    disabled={loading}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Aktifkan
                  </Button>
                )}
                {k.status !== "Arsip" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleArchive(k)}
                    disabled={loading}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Arsipkan
                  </Button>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
