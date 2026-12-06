"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { PublicOrganisasi } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "./ImageUploadField";

export function OrganisasiManager({
  kabinetId,
  initialItems,
  isReadOnly,
}: {
  kabinetId: string;
  initialItems: PublicOrganisasi[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<
    (Partial<PublicOrganisasi> & { misiText?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing({
      nama: "",
      nama_lengkap: "",
      slug: "",
      tipe: "Himpunan",
      departemen: "",
      deskripsi: "",
      logo_url: "",
      visi: "",
      misi: [],
      misiText: "",
      instagram_url: "",
      linkedin_url: "",
      sort_order: initialItems.length + 1,
      is_published: true,
    });
  };

  const openEdit = (item: PublicOrganisasi) => {
    setEditing({
      ...item,
      misiText: (item.misi ?? []).join("\n"),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || isReadOnly) return;
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const misiArray = (editing.misiText ?? "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        kabinet_id: kabinetId,
        nama: (editing.nama || "").trim(),
        nama_lengkap: (editing.nama_lengkap || "").trim(),
        slug: (editing.slug || "").trim().toLowerCase(),
        tipe: editing.tipe || "Himpunan",
        departemen: (editing.departemen || "").trim(),
        deskripsi: (editing.deskripsi || "").trim(),
        logo_url: editing.logo_url || "",
        visi: (editing.visi || "").trim(),
        misi: misiArray,
        instagram_url: (editing.instagram_url || "").trim(),
        linkedin_url: (editing.linkedin_url || "").trim(),
        sort_order: Number(editing.sort_order ?? 0),
        is_published: Boolean(editing.is_published),
      };

      const { error } = editing.id
        ? await supabase.from("organisasi").update(payload).eq("id", editing.id)
        : await supabase.from("organisasi").insert(payload);

      if (error) {
        setMsg(`Gagal menyimpan: ${error.message}`);
        return;
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setEditing(null);
      setMsg("Data Himpunan/UKM berhasil disimpan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    if (isReadOnly || !confirm(`Hapus ${nama}?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("organisasi").delete().eq("id", id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Himpunan &amp; UKM FTI
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Kelola lembaga kemahasiswaan (Himpunan &amp; UKM) yang tampil di halaman Tentang.
          </p>
        </div>
        {!isReadOnly && (
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            Tambah Lembaga
          </Button>
        )}
      </div>

      {msg && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {msg}
        </div>
      )}

      {editing && !isReadOnly && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            {editing.id ? "Edit Himpunan/UKM" : "Tambah Himpunan/UKM"}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Singkatan / Nama Pendek</label>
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
                <label className="text-sm font-medium">Nama Lengkap</label>
                <Input
                  required
                  value={editing.nama_lengkap || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, nama_lengkap: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Slug URL</label>
                <Input
                  required
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Tipe</label>
                <Select
                  value={editing.tipe || "Himpunan"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tipe: e.target.value as "Himpunan" | "UKM",
                    })
                  }
                >
                  <option value="Himpunan">Himpunan</option>
                  <option value="UKM">UKM</option>
                </Select>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium">Departemen / Subjudul</label>
                <Input
                  value={editing.departemen || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, departemen: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Deskripsi</label>
              <Textarea
                rows={3}
                value={editing.deskripsi || ""}
                onChange={(e) =>
                  setEditing({ ...editing, deskripsi: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Visi Lembaga</label>
              <Textarea
                rows={2}
                value={editing.visi || ""}
                onChange={(e) => setEditing({ ...editing, visi: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Misi Utama (1 poin per baris)
              </label>
              <Textarea
                rows={4}
                value={editing.misiText ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, misiText: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Instagram URL</label>
                <Input
                  value={editing.instagram_url || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, instagram_url: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">LinkedIn URL</label>
                <Input
                  value={editing.linkedin_url || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, linkedin_url: e.target.value })
                  }
                />
              </div>
            </div>

            <ImageUploadField
              label="Logo Lembaga"
              value={editing.logo_url || ""}
              onChange={(url) => setEditing({ ...editing, logo_url: url })}
              folder="organisasi"
            />

            <div className="flex flex-wrap items-center gap-6">
              <div className="w-28 space-y-1">
                <label className="text-sm font-medium">Urutan</label>
                <Input
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, sort_order: Number(e.target.value) })
                  }
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm pt-5 cursor-pointer">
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
        {initialItems.map((o) => (
          <Card key={o.id} className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{o.tipe}</Badge>
                <Badge variant={o.is_published ? "success" : "accent"}>
                  {o.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <h3 className="font-semibold text-[var(--color-heading)]">
                {o.nama} — {o.nama_lengkap}
              </h3>
              <p className="text-xs text-[var(--color-body)]">{o.departemen}</p>
            </div>
            {!isReadOnly && (
              <div className="flex gap-1.5 shrink-0">
                <Button size="sm" variant="outline" onClick={() => openEdit(o)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(o.id, o.nama)}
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
