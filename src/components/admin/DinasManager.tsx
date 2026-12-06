"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Upload, Loader2, Users, Camera } from "lucide-react";
import type {
  PublicDinas,
  PublicDinasPhoto,
  PublicStaff,
} from "@/lib/seed/vismayakriya-fallback";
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
  initialStaff,
  isReadOnly,
}: {
  kabinetId: string;
  initialDinas: PublicDinas[];
  initialPhotos: PublicDinasPhoto[];
  initialStaff: PublicStaff[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<
    (Partial<PublicDinas> & { misiText?: string }) | null
  >(null);
  const [photos, setPhotos] = useState<PublicDinasPhoto[]>(initialPhotos);
  const [staffList, setStaffList] = useState<PublicStaff[]>(initialStaff);
  const [editingStaff, setEditingStaff] = useState<Partial<PublicStaff> | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoPeriode, setPhotoPeriode] = useState("Periode 2026");
  const [msg, setMsg] = useState<string | null>(null);
  const [staffMsg, setStaffMsg] = useState<string | null>(null);

  useEffect(() => {
    setPhotos(initialPhotos);
  }, [initialPhotos]);

  useEffect(() => {
    setStaffList(initialStaff);
  }, [initialStaff]);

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
    setEditingStaff(null);
    setStaffMsg(null);
  };

  const openEdit = (d: PublicDinas) => {
    setEditing({
      ...d,
      misiText: (d.misi ?? []).join("\n"),
    });
    setEditingStaff(null);
    setStaffMsg(null);
    setMsg(null);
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
      setEditingStaff(null);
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
    if (editing?.id === id) {
      setEditing(null);
      setEditingStaff(null);
    }
    router.refresh();
  };

  const handleUploadDinasPhoto = async (
    dinasId: string,
    files: FileList | null
  ) => {
    if (!files || files.length === 0 || isReadOnly) return;
    setUploadingPhoto(true);
    setMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const existingCount = photos.filter((p) => p.dinas_id === dinasId).length;
      const inserted: PublicDinasPhoto[] = [];
      for (let i = 0; i < files.length; i++) {
        const { url } = await uploadPublicMedia(files[i], "dinas-photos");
        const { data, error } = await supabase
          .from("dinas_photos")
          .insert({
            kabinet_id: kabinetId,
            dinas_id: dinasId,
            image_url: url,
            caption:
              photoCaption.trim() ||
              `Foto Press Release ${editing?.nama_singkat || ""}`.trim(),
            periode_label: photoPeriode.trim() || "Periode 2026",
            urutan: existingCount + i + 1,
          })
          .select("*")
          .single();
        if (error) {
          setMsg(`Gagal mengunggah foto: ${error.message}`);
        } else if (data) {
          inserted.push(data as PublicDinasPhoto);
        }
      }
      if (inserted.length > 0) {
        setPhotos((prev) => [...prev, ...inserted]);
        setPhotoCaption("");
      }
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      router.refresh();
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeleteDinasPhoto = async (photoId: string) => {
    if (isReadOnly || !confirm("Hapus foto press release / kegiatan dinas ini?"))
      return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("dinas_photos")
      .delete()
      .eq("id", photoId);
    if (!error) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    }
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  const currentDinasPhotos = editing?.id
    ? photos.filter((p) => p.dinas_id === editing.id)
    : [];

  const currentDinasStaff = editing?.id
    ? staffList
        .filter((s) => s.dinas_id === editing.id)
        .sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
    : [];

  const openNewStaff = () => {
    if (!editing?.id) return;
    setEditingStaff({
      dinas_id: editing.id,
      nama: "",
      jabatan: `Staf ${editing.jenis || "Dinas"} ${editing.nama_singkat || ""}`.trim(),
      role_level: "fungsionaris",
      jurusan: "",
      prodi: "",
      angkatan: "",
      foto_url: "",
      instagram_url: "",
      linkedin_url: "",
      is_kabinet_inti: false,
      core_group: "",
      urutan: currentDinasStaff.length + 1,
      is_published: true,
    });
    setStaffMsg(null);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.id || !editingStaff || isReadOnly) return;
    setSavingStaff(true);
    setStaffMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const jurusanClean = (
        editingStaff.jurusan ||
        editingStaff.prodi ||
        ""
      ).trim();
      const payload = {
        kabinet_id: kabinetId,
        dinas_id: editing.id,
        nama: (editingStaff.nama || "").trim(),
        jabatan: (editingStaff.jabatan || "").trim(),
        jurusan: jurusanClean,
        prodi: jurusanClean,
        angkatan: (editingStaff.angkatan || "").trim(),
        foto_url: editingStaff.foto_url || "",
        instagram_url: (editingStaff.instagram_url || "").trim(),
        linkedin_url: (editingStaff.linkedin_url || "").trim(),
        is_kabinet_inti: false,
        core_group: "",
        role_level: editingStaff.role_level || "fungsionaris",
        urutan: Number(editingStaff.urutan ?? 0),
        is_published: Boolean(editingStaff.is_published),
      };

      if (editingStaff.id) {
        const { data, error } = await supabase
          .from("staff")
          .update(payload)
          .eq("id", editingStaff.id)
          .select("*")
          .single();
        if (error) {
          setStaffMsg(`Gagal menyimpan biodata staf: ${error.message}`);
          return;
        }
        if (data) {
          setStaffList((prev) =>
            prev.map((item) =>
              item.id === editingStaff.id ? (data as PublicStaff) : item
            )
          );
        }
      } else {
        const { data, error } = await supabase
          .from("staff")
          .insert(payload)
          .select("*")
          .single();
        if (error) {
          setStaffMsg(`Gagal menambah staf: ${error.message}`);
          return;
        }
        if (data) {
          setStaffList((prev) => [...prev, data as PublicStaff]);
        }
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setEditingStaff(null);
      setStaffMsg("Biodata pimpinan/staf berhasil disimpan.");
      router.refresh();
    } finally {
      setSavingStaff(false);
    }
  };

  const handleDeleteStaff = async (id: string, nama: string) => {
    if (isReadOnly || !confirm(`Hapus biodata staf "${nama}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("staff").delete().eq("id", id);
    if (!error) {
      setStaffList((prev) => prev.filter((item) => item.id !== id));
    }
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Dinas &amp; Biro
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Kelola daftar dinas, visi/misi, biodata pimpinan &amp; staf, serta foto press release per dinas.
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
        <>
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--color-heading)]">
              {editing.id
                ? `Edit ${editing.jenis} ${editing.nama_singkat}`
                : "Tambah Dinas/Biro Baru"}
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
                  label="Foto Banner / Press Release Default Unit"
                  value={editing.banner_url || ""}
                  onChange={(url) => setEditing({ ...editing, banner_url: url })}
                  folder="dinas-banner"
                />
              </div>

              {editing.id ? (
                <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-page-bg)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-[var(--color-primary-dark)]" />
                    <p className="text-sm font-semibold text-[var(--color-heading)]">
                      Foto Press Release &amp; Kegiatan Dinas/Biro ({currentDinasPhotos.length} Foto)
                    </p>
                  </div>
                  <p className="text-xs text-[var(--color-body)]">
                    Foto yang diunggah di sini akan tampil pada slider banner utama di halaman detail {editing.jenis} {editing.nama_singkat}.
                  </p>
                  <div className="flex flex-wrap gap-2 items-center">
                    <Input
                      placeholder="Caption foto press release / kegiatan"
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
                        {uploadingPhoto
                          ? "Mengunggah..."
                          : "Unggah Foto Press Release"}
                      </Button>
                    </label>
                  </div>

                  {currentDinasPhotos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                      {currentDinasPhotos.map((dp) => (
                        <div
                          key={dp.id}
                          className="overflow-hidden rounded-lg border border-[var(--color-card-border)] bg-white"
                        >
                          <div className="relative aspect-[16/10]">
                            <img
                              src={dp.image_url}
                              alt={dp.caption || "Foto Press Release"}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteDinasPhoto(dp.id)}
                              className="absolute right-1.5 top-1.5 rounded-full bg-white/95 p-1.5 text-red-700 shadow cursor-pointer hover:bg-red-50"
                              aria-label="Hapus foto press release"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="px-2.5 py-2 space-y-0.5">
                            <p className="text-xs font-medium text-[var(--color-heading)] line-clamp-1">
                              {dp.caption || "Foto Press Release"}
                            </p>
                            <p className="text-[11px] text-[var(--color-body)]">
                              {dp.periode_label || "Periode 2026"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[var(--color-card-border)] bg-[var(--color-page-bg)] px-4 py-3 text-xs text-[var(--color-body)]">
                  Simpan dinas/biro terlebih dahulu untuk menambahkan foto press release dan biodata staf.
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
                  {saving ? "Menyimpan..." : "Simpan Dinas/Biro"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditing(null);
                    setEditingStaff(null);
                  }}
                >
                  Tutup
                </Button>
              </div>
            </form>
          </Card>

          {/* PANEL KELOLA BIODATA PIMPINAN & STAF UNIT (FORM TERPISAH) */}
          {editing.id && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[var(--color-primary-dark)]" />
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--color-heading)]">
                      Kelola Biodata Pimpinan &amp; Staf — {editing.jenis}{" "}
                      {editing.nama_singkat} ({currentDinasStaff.length} Orang)
                    </h2>
                    <p className="text-xs text-[var(--color-body)]">
                      Tambah, edit, atau unggah foto pimpinan dan staf untuk unit ini.
                    </p>
                  </div>
                </div>
                <Button type="button" size="sm" onClick={openNewStaff}>
                  <Plus className="h-4 w-4" />
                  Tambah Staf / Pimpinan
                </Button>
              </div>

              {staffMsg && (
                <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-2.5 text-sm text-[var(--color-primary-dark)]">
                  {staffMsg}
                </div>
              )}

              {editingStaff && (
                <div className="rounded-xl border border-[var(--color-card-border)] bg-[var(--color-page-bg)] p-4 space-y-4">
                  <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                    {editingStaff.id
                      ? `Edit Biodata: ${editingStaff.nama}`
                      : `Tambah Staf / Pimpinan Baru (${editing.nama_singkat})`}
                  </h3>
                  <form onSubmit={handleSaveStaff} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Nama Lengkap</label>
                        <Input
                          required
                          value={editingStaff.nama || ""}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              nama: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Jabatan</label>
                        <Input
                          required
                          placeholder="Contoh: Kepala Biro Audkes / Staf Biro Audkes"
                          value={editingStaff.jabatan || ""}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              jabatan: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Level Jabatan</label>
                        <Select
                          value={editingStaff.role_level || "fungsionaris"}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              role_level: e.target.value as
                                | "pimpinan"
                                | "fungsionaris",
                            })
                          }
                        >
                          <option value="pimpinan">Jajaran Pimpinan</option>
                          <option value="fungsionaris">
                            Fungsionaris &amp; Staf
                          </option>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">
                          Jurusan / Prodi
                        </label>
                        <Input
                          placeholder="Contoh: Teknik Komputer"
                          value={
                            editingStaff.jurusan || editingStaff.prodi || ""
                          }
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              jurusan: e.target.value,
                              prodi: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Angkatan</label>
                        <Input
                          placeholder="Contoh: 2024"
                          value={editingStaff.angkatan || ""}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              angkatan: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Urutan</label>
                        <Input
                          type="number"
                          value={editingStaff.urutan ?? 1}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              urutan: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">
                          Instagram URL (Opsional)
                        </label>
                        <Input
                          placeholder="https://instagram.com/..."
                          value={editingStaff.instagram_url || ""}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              instagram_url: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">
                          LinkedIn URL (Opsional)
                        </label>
                        <Input
                          placeholder="https://linkedin.com/in/..."
                          value={editingStaff.linkedin_url || ""}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              linkedin_url: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="flex items-end pb-2">
                        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(editingStaff.is_published)}
                            onChange={(e) =>
                              setEditingStaff({
                                ...editingStaff,
                                is_published: e.target.checked,
                              })
                            }
                          />
                          Publikasikan
                        </label>
                      </div>
                    </div>

                    <ImageUploadField
                      label="Foto Pengurus / Staf"
                      value={editingStaff.foto_url || ""}
                      onChange={(url) =>
                        setEditingStaff({ ...editingStaff, foto_url: url })
                      }
                      folder="staff"
                    />

                    <div className="flex gap-2">
                      <Button type="submit" size="sm" disabled={savingStaff}>
                        {savingStaff ? "Menyimpan..." : "Simpan Biodata Staf"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingStaff(null)}
                      >
                        Batal
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {currentDinasStaff.length === 0 ? (
                <p className="text-sm text-[var(--color-body)]">
                  Belum ada pimpinan atau staf yang terdaftar untuk {editing.jenis}{" "}
                  {editing.nama_singkat}. Klik &ldquo;Tambah Staf / Pimpinan&rdquo;
                  untuk menambahkan biodata dan foto.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {currentDinasStaff.map((st) => {
                    const isLeader =
                      st.role_level === "pimpinan" ||
                      /kepala|sekretaris|wakil/i.test(st.jabatan);
                    return (
                      <div
                        key={st.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-card-border)] bg-white p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--color-primary)] bg-[var(--color-page-bg)] flex items-center justify-center">
                            {st.foto_url ? (
                              <img
                                src={st.foto_url}
                                alt={st.nama}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <span className="text-sm font-bold text-[var(--color-primary-dark)]">
                                {st.nama.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant={isLeader ? "accent" : "outline"}>
                                {isLeader ? "Pimpinan" : "Staf"}
                              </Badge>
                              {!st.is_published && (
                                <Badge variant="danger">Draft</Badge>
                              )}
                            </div>
                            <p className="truncate text-sm font-semibold text-[var(--color-heading)]">
                              {st.nama}
                            </p>
                            <p className="truncate text-xs text-[var(--color-primary-dark)] font-medium">
                              {st.jabatan}
                            </p>
                            <p className="truncate text-[11px] text-[var(--color-body)]">
                              {[
                                st.jurusan || st.prodi,
                                st.angkatan ? `Angkatan ${st.angkatan}` : "",
                              ]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingStaff(st);
                              setStaffMsg(null);
                            }}
                            aria-label={`Edit ${st.nama}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteStaff(st.id, st.nama)}
                            aria-label={`Hapus ${st.nama}`}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-700" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          )}
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialDinas.map((d) => {
          const unitStaffCount = staffList.filter(
            (s) => s.dinas_id === d.id
          ).length;
          const unitPhotoCount = photos.filter((p) => p.dinas_id === d.id).length;
          return (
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
                  /{d.slug} &bull; Urutan {d.urutan} &bull; {unitStaffCount} Staf &bull;{" "}
                  {unitPhotoCount} Foto Press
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
          );
        })}
      </div>
    </div>
  );
}
