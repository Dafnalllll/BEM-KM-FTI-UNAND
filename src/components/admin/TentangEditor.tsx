"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";
import type { PublicFilosofi, PublicKabinet } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "./ImageUploadField";

export function TentangEditor({
  kabinet,
  initialFilosofi,
  isReadOnly,
}: {
  kabinet: PublicKabinet;
  initialFilosofi: PublicFilosofi[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [nama, setNama] = useState(kabinet.nama);
  const [periode, setPeriode] = useState(kabinet.periode);
  const [tagline, setTagline] = useState(kabinet.tagline);
  const [deskripsi, setDeskripsi] = useState(kabinet.deskripsi);
  const [visi, setVisi] = useState(kabinet.visi);
  const [misi, setMisi] = useState(kabinet.misi);
  const [filosofiNama, setFilosofiNama] = useState(kabinet.filosofi_nama);
  const [filosofiItems, setFilosofiItems] = useState<
    Array<{ id?: string; judul: string; isi: string }>
  >(
    initialFilosofi.map((f) => ({
      id: f.id,
      judul: f.judul,
      isi: f.isi,
    }))
  );
  const [logoUrl, setLogoUrl] = useState(kabinet.logo_url);
  const [heroUrl, setHeroUrl] = useState(kabinet.hero_image_url);
  const [strukturUrl, setStrukturUrl] = useState(kabinet.struktur_image_url);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("kabinets")
        .update({
          nama: nama.trim(),
          periode: periode.trim(),
          tagline: tagline.trim(),
          deskripsi: deskripsi.trim(),
          visi: visi.trim(),
          misi,
          filosofi_nama: filosofiNama.trim(),
          logo_url: logoUrl,
          hero_image_url: heroUrl,
          struktur_image_url: strukturUrl,
        })
        .eq("id", kabinet.id);

      if (error) {
        setStatusMsg(`Gagal menyimpan: ${error.message}`);
        return;
      }

      // Sinkronkan tabel tentang_filosofi per kabinet
      await supabase
        .from("tentang_filosofi")
        .delete()
        .eq("kabinet_id", kabinet.id);

      const cleanFilosofi = filosofiItems
        .map((f, idx) => ({
          kabinet_id: kabinet.id,
          judul: f.judul.trim(),
          isi: f.isi.trim(),
          sort_order: idx + 1,
        }))
        .filter((f) => f.judul.length > 0);

      if (cleanFilosofi.length > 0) {
        await supabase.from("tentang_filosofi").insert(cleanFilosofi);
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setStatusMsg("Profil kabinet berhasil disimpan dan dipublikasikan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Tentang &amp; Profil Kabinet
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Ubah informasi utama, visi, misi, filosofi, dan gambar struktur organisasi.
          </p>
        </div>
        {!isReadOnly && (
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        )}
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {statusMsg}
        </div>
      )}

      <Card className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nama Kabinet</label>
            <Input
              disabled={isReadOnly}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Periode</label>
            <Input
              disabled={isReadOnly}
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Tagline</label>
          <Input
            disabled={isReadOnly}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Deskripsi Organisasi</label>
          <Textarea
            rows={4}
            disabled={isReadOnly}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Visi Kabinet</label>
          <Textarea
            rows={3}
            disabled={isReadOnly}
            value={visi}
            onChange={(e) => setVisi(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Filosofi Nama Kabinet</label>
          <Textarea
            rows={3}
            disabled={isReadOnly}
            value={filosofiNama}
            onChange={(e) => setFilosofiNama(e.target.value)}
          />
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            Daftar Misi
          </h2>
          {!isReadOnly && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setMisi([...misi, { title: "", desc: "" }])}
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Misi
            </Button>
          )}
        </div>
        <div className="space-y-3">
          {misi.map((m, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[var(--color-card-border)] p-4 space-y-2 bg-[var(--color-page-bg)]"
            >
              <div className="flex items-center justify-between gap-2">
                <Input
                  disabled={isReadOnly}
                  placeholder="Judul misi"
                  value={m.title}
                  onChange={(e) => {
                    const next = [...misi];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setMisi(next);
                  }}
                />
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={() => setMisi(misi.filter((_, i) => i !== idx))}
                    className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Hapus misi"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Textarea
                rows={2}
                disabled={isReadOnly}
                placeholder="Penjelasan misi"
                value={m.desc}
                onChange={(e) => {
                  const next = [...misi];
                  next[idx] = { ...next[idx], desc: e.target.value };
                  setMisi(next);
                }}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            Kartu Elemen Filosofi
          </h2>
          {!isReadOnly && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setFilosofiItems([...filosofiItems, { judul: "", isi: "" }])
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Elemen Filosofi
            </Button>
          )}
        </div>
        <div className="space-y-3">
          {filosofiItems.map((f, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[var(--color-card-border)] p-4 space-y-2 bg-[var(--color-page-bg)]"
            >
              <div className="flex items-center justify-between gap-2">
                <Input
                  disabled={isReadOnly}
                  placeholder="Judul elemen (misal: Bentuk Api)"
                  value={f.judul}
                  onChange={(e) => {
                    const next = [...filosofiItems];
                    next[idx] = { ...next[idx], judul: e.target.value };
                    setFilosofiItems(next);
                  }}
                />
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={() =>
                      setFilosofiItems(filosofiItems.filter((_, i) => i !== idx))
                    }
                    className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Hapus elemen filosofi"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Textarea
                rows={2}
                disabled={isReadOnly}
                placeholder="Makna filosofi"
                value={f.isi}
                onChange={(e) => {
                  const next = [...filosofiItems];
                  next[idx] = { ...next[idx], isi: e.target.value };
                  setFilosofiItems(next);
                }}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ImageUploadField
          label="Logo Kabinet"
          value={logoUrl}
          onChange={setLogoUrl}
          folder="kabinet-logo"
          disabled={isReadOnly}
        />
        <ImageUploadField
          label="Foto Hero Beranda"
          value={heroUrl}
          onChange={setHeroUrl}
          folder="kabinet-hero"
          disabled={isReadOnly}
        />
        <ImageUploadField
          label="Bagan Struktur Organisasi"
          value={strukturUrl}
          onChange={setStrukturUrl}
          folder="kabinet-struktur"
          disabled={isReadOnly}
        />
      </Card>
    </form>
  );
}
