"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Upload, Loader2 } from "lucide-react";
import type { PublicDinas, PublicDinasPhoto } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPublicMedia } from "@/lib/upload";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "./ImageUploadField";

export function DinasManager({
  kabinetId,
  initialDinas,
  initialPhotos,
  isReadOnly,
}: {
  kabinetId: string;
  initialDinas: PublicDinas[];
  initialPhotos: PublicDinasPhoto[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<
    (Partial<PublicDinas> & { misiText?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoPeriode, setPhotoPeriode] = useState("Periode 2026");
  const [msg, setMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing({
      nama: "",
      nama_singkat: "",
      slug: "",
      jenis: "Dinas",
      subjudul: "",
      deskripsi: "",
      visi: "",
      misi: [],
      misiText: "",
      ikon_url: "",
      banner_url: "",
      cover_caption: "",
      cover_periode: "Periode 2026",
      ketua_nama: "",
      wakil_nama: "",
      urutan: initialDinas.length + 1,
      is_published: true,
    });
  };

  const openEdit = (d: PublicDinas) => {
    setEditing({
      ...d,
      misiText: (d.misi ?? []).join("\n"),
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
        nama_singkat: (editing.nama_singkat || "").trim(),
        slug: (editing.slug || "").trim().toLowerCase(),
        jenis: editing.jenis || "Dinas",
        subjudul: (editing.subjudul || "").trim(),
        deskripsi: (editing.deskripsi || "").trim(),
        visi: (editing.visi || "").trim(),
        misi: misiArray,
        ikon_url: editing.ikon_url || "",
        banner_url: editing.banner_url || "",
        cover_caption: (editing.cover_caption || "").trim(),
        cover_periode: (editing.cover_periode || "Periode 2026").trim(),
        ketua_nama: (editing.ketua_nama || "").trim(),
        wakil_nama: (editing.wakil_nama || "").trim(),
        urutan: Number(editing.urutan ?? 0),
        is_published: Boolean(editing.is_published),
      };

      const { error } = editing.id
        ? await supabase.from("dinas_biro").update(payload).eq("id", editing.id)
        : await supabase.from("dinas_biro").insert(payload);

      if (error) {
        setMsg(`Gagal menyimpan: ${error.message}`);
        return;
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setEditing(null);
      setMsg("Data Dinas/Biro berhasil disimpan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    if (isReadOnly || !confirm(`Hapus ${nama}?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("dinas_biro").delete().eq("id", id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  const handleUploadDinasPhoto = async (
    dinasId: string,
    files: FileList | null
  ) => {
    if (!files || files.length === 0 || isReadOnly) return;
    setUploadingPhoto(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const existingCount = initialPhotos.filter((p) => p.dinas_id === dinasId).length;
      for (let i = 0; i < files.length; i++) {
        const { url } = await uploadPublicMedia(files[i], "dinas-photos");
        await supabase.from("dinas_photos").insert({
          kabinet_id: kabinetId,
          dinas_id: dinasId,
          image_url: url,
          caption: photoCaption.trim(),
          periode_label: photoPeriode.trim() || "Periode 2026",
          urutan: existingCount + i + 1,
        });
      }
      setPhotoCaption("");
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      router.refresh();
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeleteDinasPhoto = async (photoId: string) => {
    if (isReadOnly || !confirm("Hapus foto kegiatan dinas ini?")) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("dinas_photos").delete().eq("id", photoId);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  const currentDinasPhotos = editing?.id
    ? initialPhotos.filter((p) => p.dinas_id === editing.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Dinas &amp; Biro
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Kelola daftar dinas, visi/misi, pimpinan, serta foto kegiatan per dinas.
          </p>
        </div>
        {!isReadOnly && (
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            Tambah Dinas/Biro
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
            {editing.id ? "Edit Dinas/Biro" : "Tambah Dinas/Biro Baru"}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nama Lengkap</label>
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
                <label className="text-sm font-medium">Singkatan</label>
                <Input
                  required
                  value={editing.nama_singkat || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, nama_singkat: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Slug URL</label>
                <Input
                  required
                  value={editing.slug || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Jenis</label>
                <Select
                  value={editing.jenis || "Dinas"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      jenis: e.target.value as "Dinas" | "Biro",
                    })
                  }
                >
                  <option value="Dinas">Dinas</option>
                  <option value="Biro">Biro</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nama Kepala</label>
                <Input
                  value={editing.ketua_nama || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, ketua_nama: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Sekretaris / Wakil</label>
                <Input
                  value={editing.wakil_nama || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, wakil_nama: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Subjudul Singkat</label>
              <Input
                value={editing.subjudul || ""}
                onChange={(e) =>
                  setEditing({ ...editing, subjudul: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Deskripsi Lengkap</label>
              <Textarea
                rows={3}
                value={editing.deskripsi || ""}
                onChange={(e) =>
                  setEditing({ ...editing, deskripsi: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Visi Departemen</label>
                <Textarea
                  rows={3}
                  value={editing.visi || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, visi: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Misi Utama (1 poin per baris)
                </label>
                <Textarea
                  rows={3}
                  value={editing.misiText ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, misiText: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Caption Foto Cover</label>
                <Input
                  value={editing.cover_caption || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, cover_caption: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Label Periode Cover</label>
                <Input
                  value={editing.cover_periode || "Periode 2026"}
                  onChange={(e) =>
                    setEditing({ ...editing, cover_periode: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploadField
                label="Ikon / Logo Unit"
                value={editing.ikon_url || ""}
                onChange={(url) => setEditing({ ...editing, ikon_url: url })}
                folder="dinas-ikon"
              />
              <ImageUploadField
                label="Foto Banner Default Unit"
                value={editing.banner_url || ""}
                onChange={(url) => setEditing({ ...editing, banner_url: url })}
                folder="dinas-banner"
              />
            </div>

            {editing.id && (
              <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-page-bg)] p-4 space-y-3">
                <p className="text-sm font-semibold text-[var(--color-heading)]">
                  Galeri Foto Slider ({currentDinasPhotos.length} Foto)
                </p>
                <div className="flex flex-wrap gap-2 items-center">
                  <Input
                    placeholder="Caption foto baru"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    className="max-w-xs"
                  />
                  <Input
                    placeholder="Periode 2026"
                    value={photoPeriode}
                    onChange={(e) => setPhotoPeriode(e.target.value)}
                    className="w-36"
                  />
                  <label className="inline-flex">
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadDinasPhoto(editing.id!, e.target.files)
                      }
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={uploadingPhoto}
                      onClick={(e) => {
                        const input = e.currentTarget
                          .previousElementSibling as HTMLInputElement | null;
                        input?.click();
                      }}
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {uploadingPhoto ? "Mengunggah..." : "Unggah Foto"}
                    </Button>
                  </label>
                </div>

                {currentDinasPhotos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {currentDinasPhotos.map((dp) => (
                      <div
                        key={dp.id}
                        className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[var(--color-card-border)]"
                      >
                        <img
                          src={dp.image_url}
                          alt={dp.caption}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteDinasPhoto(dp.id)}
                          className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-700 shadow cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-6">
              <div className="w-28 space-y-1">
                <label className="text-sm font-medium">Urutan</label>
                <Input
                  type="number"
                  value={editing.urutan ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, urutan: Number(e.target.value) })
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
                Publikasikan (tampil di situs publik)
              </label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialDinas.map((d) => (
          <Card key={d.id} className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{d.jenis}</Badge>
                <Badge variant={d.is_published ? "success" : "accent"}>
                  {d.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <h3 className="font-semibold text-[var(--color-heading)]">
                {d.nama_singkat} — {d.nama}
              </h3>
              <p className="text-xs text-[var(--color-body)]">
                /{d.slug} • Urutan {d.urutan}
              </p>
            </div>
            {!isReadOnly && (
              <div className="flex gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(d)}
                  aria-label={`Edit ${d.nama_singkat}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(d.id, d.nama_singkat)}
                  aria-label={`Hapus ${d.nama_singkat}`}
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
