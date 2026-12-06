"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "./ImageUploadField";

interface ProkerRow {
  id: string;
  dinas_id: string | null;
  nama: string;
  slug: string;
  deskripsi: string;
  tanggal: string;
  lokasi: string;
  status: "Akan Datang" | "Berjalan" | "Terlaksana";
  dokumentasi_url: string;
  is_featured: boolean;
  is_published: boolean;
}

export function ProkerManager({
  kabinetId,
  dinasList,
  initialPrograms,
  isReadOnly,
}: {
  kabinetId: string;
  dinasList: PublicDinas[];
  initialPrograms: ProkerRow[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Partial<ProkerRow> | null>(null);
  const [saving, setSaving] = useState(false);

  const dinasMap = new Map(dinasList.map((d) => [d.id, d.nama_singkat]));

  const openNew = () => {
    setEditing({
      nama: "",
      slug: "",
      dinas_id: dinasList[0]?.id ?? null,
      deskripsi: "",
      tanggal: "",
      lokasi: "",
      status: "Akan Datang",
      dokumentasi_url: "",
      is_featured: false,
      is_published: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || isReadOnly) return;
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const payload = {
        kabinet_id: kabinetId,
        dinas_id: editing.dinas_id || null,
        nama: (editing.nama || "").trim(),
        slug: (editing.slug || "").trim().toLowerCase(),
        deskripsi: (editing.deskripsi || "").trim(),
        tanggal: (editing.tanggal || "").trim(),
        lokasi: (editing.lokasi || "").trim(),
        status: editing.status || "Akan Datang",
        dokumentasi_url: editing.dokumentasi_url || "",
        is_featured: Boolean(editing.is_featured),
        is_published: Boolean(editing.is_published),
      };

      if (editing.id) {
        await supabase.from("programs").update(payload).eq("id", editing.id);
      } else {
        await supabase.from("programs").insert(payload);
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setEditing(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    if (isReadOnly || !confirm(`Hapus ${nama}?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("programs").delete().eq("id", id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Program Kerja
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Kelola agenda dan status program kerja setiap dinas &amp; biro.
          </p>
        </div>
        {!isReadOnly && (
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            Tambah Program Kerja
          </Button>
        )}
      </div>

      {editing && !isReadOnly && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            {editing.id ? "Edit Program Kerja" : "Tambah Program Kerja"}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nama Program</label>
                <Input
                  required
                  value={editing.nama || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      nama: e.target.value,
                      slug:
                        editing.id
                          ? editing.slug
                          : e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9\s-]/g, "")
                              .trim()
                              .replace(/\s+/g, "-"),
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Slug</label>
                <Input
                  required
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Dinas / Biro</label>
                <Select
                  value={editing.dinas_id || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, dinas_id: e.target.value || null })
                  }
                >
                  <option value="">Umum / Kabinet</option>
                  {dinasList.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.jenis} {d.nama_singkat}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={editing.status || "Akan Datang"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as ProkerRow["status"],
                    })
                  }
                >
                  <option value="Akan Datang">Akan Datang</option>
                  <option value="Berjalan">Berjalan</option>
                  <option value="Terlaksana">Terlaksana</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Waktu / Tanggal</label>
                <Input
                  value={editing.tanggal || ""}
                  onChange={(e) => setEditing({ ...editing, tanggal: e.target.value })}
                  placeholder="Contoh: Oktober 2026"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Lokasi</label>
                <Input
                  value={editing.lokasi || ""}
                  onChange={(e) => setEditing({ ...editing, lokasi: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Deskripsi</label>
              <Textarea
                rows={3}
                value={editing.deskripsi || ""}
                onChange={(e) => setEditing({ ...editing, deskripsi: e.target.value })}
              />
            </div>

            <ImageUploadField
              label="Foto Dokumentasi (Opsional)"
              value={editing.dokumentasi_url || ""}
              onChange={(url) => setEditing({ ...editing, dokumentasi_url: url })}
              folder="proker"
            />

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_featured)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_featured: e.target.checked })
                  }
                />
                Tampilkan di Beranda (Unggulan)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_published)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_published: e.target.checked })
                  }
                />
                Publikasikan
              </label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialPrograms.map((p) => (
          <Card key={p.id} className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap gap-1.5">
                <Badge>{p.dinas_id ? dinasMap.get(p.dinas_id) ?? "Dinas" : "Kabinet"}</Badge>
                <Badge variant="outline">{p.status}</Badge>
                <Badge variant={p.is_published ? "success" : "accent"}>
                  {p.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <h3 className="font-semibold text-[var(--color-heading)]">{p.nama}</h3>
              <p className="text-xs text-[var(--color-body)]">
                {p.tanggal} {p.lokasi ? `• ${p.lokasi}` : ""}
              </p>
            </div>
            {!isReadOnly && (
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="outline" onClick={() => setEditing(p)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(p.id, p.nama)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-700" />
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
