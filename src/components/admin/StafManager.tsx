"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { PublicDinas, PublicStaff } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "./ImageUploadField";

export function StafManager({
  kabinetId,
  dinasList,
  initialStaff,
  isReadOnly,
}: {
  kabinetId: string;
  dinasList: PublicDinas[];
  initialStaff: PublicStaff[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Partial<PublicStaff> | null>(null);
  const [saving, setSaving] = useState(false);

  const dinasMap = new Map(dinasList.map((d) => [d.id, d.nama_singkat]));

  const openNew = () => {
    setEditing({
      nama: "",
      jabatan: "",
      dinas_id: null,
      jurusan: "",
      angkatan: "",
      foto_url: "",
      instagram_url: "",
      linkedin_url: "",
      is_kabinet_inti: false,
      core_group: "",
      role_level: "fungsionaris",
      prodi: "",
      urutan: initialStaff.length + 1,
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
        jabatan: (editing.jabatan || "").trim(),
        jurusan: (editing.jurusan || "").trim(),
        prodi: (editing.prodi || editing.jurusan || "").trim(),
        angkatan: (editing.angkatan || "").trim(),
        foto_url: editing.foto_url || "",
        instagram_url: (editing.instagram_url || "").trim(),
        linkedin_url: (editing.linkedin_url || "").trim(),
        is_kabinet_inti: Boolean(editing.is_kabinet_inti),
        core_group: editing.core_group || "",
        role_level: editing.role_level || "fungsionaris",
        urutan: Number(editing.urutan ?? 0),
        is_published: Boolean(editing.is_published),
      };

      if (editing.id) {
        await supabase.from("staff").update(payload).eq("id", editing.id);
      } else {
        await supabase.from("staff").insert(payload);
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
    await supabase.from("staff").delete().eq("id", id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Pengurus &amp; Staf
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Kelola data pimpinan inti, kepala dinas/biro, dan staf.
          </p>
        </div>
        {!isReadOnly && (
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            Tambah Pengurus/Staf
          </Button>
        )}
      </div>

      {editing && !isReadOnly && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            {editing.id ? "Edit Pengurus" : "Tambah Pengurus Baru"}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nama Lengkap</label>
                <Input
                  required
                  value={editing.nama || ""}
                  onChange={(e) => setEditing({ ...editing, nama: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Jabatan</label>
                <Input
                  required
                  value={editing.jabatan || ""}
                  onChange={(e) => setEditing({ ...editing, jabatan: e.target.value })}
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
                  <option value="">Kabinet Inti (Tanpa Dinas)</option>
                  {dinasList.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.jenis} {d.nama_singkat}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Jurusan / Prodi</label>
                <Input
                  value={editing.prodi || editing.jurusan || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      jurusan: e.target.value,
                      prodi: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Level Jabatan</label>
                <Select
                  value={editing.role_level || "fungsionaris"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      role_level: e.target.value as "pimpinan" | "fungsionaris",
                    })
                  }
                >
                  <option value="pimpinan">Pimpinan (Kepala / Sekretaris / Inti)</option>
                  <option value="fungsionaris">Fungsionaris &amp; Staf</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Posisi Bagan Inti (Tentang)</label>
                <Select
                  value={editing.core_group || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, core_group: e.target.value })
                  }
                >
                  <option value="">Bukan Pimpinan Inti</option>
                  <option value="gubernur">Gubernur Mahasiswa</option>
                  <option value="wakil">Wakil Gubernur</option>
                  <option value="sekretariat">Sekretariat (Sekda)</option>
                  <option value="keuangan">Keuangan (Benda)</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Angkatan</label>
                <Input
                  value={editing.angkatan || ""}
                  onChange={(e) => setEditing({ ...editing, angkatan: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Urutan</label>
                <Input
                  type="number"
                  value={editing.urutan ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, urutan: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <ImageUploadField
              label="Foto Pengurus"
              value={editing.foto_url || ""}
              onChange={(url) => setEditing({ ...editing, foto_url: url })}
              folder="staf"
            />

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_kabinet_inti)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_kabinet_inti: e.target.checked })
                  }
                />
                Tampilkan di Pimpinan Inti Kabinet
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {initialStaff.map((s) => (
          <Card key={s.id} className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline">
                  {s.dinas_id ? dinasMap.get(s.dinas_id) ?? "Dinas" : "Kabinet Inti"}
                </Badge>
                <Badge variant={s.is_published ? "success" : "accent"}>
                  {s.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <h3 className="font-semibold text-sm text-[var(--color-heading)]">
                {s.nama}
              </h3>
              <p className="text-xs text-[var(--color-body)]">{s.jabatan}</p>
            </div>
            {!isReadOnly && (
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="outline" onClick={() => setEditing(s)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(s.id, s.nama)}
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
