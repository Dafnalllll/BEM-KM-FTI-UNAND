"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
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
  kategori?: string;
  deskripsi: string;
  tanggal: string;
  lokasi: string;
  target_audience?: string;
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
  const [programs, setPrograms] = useState<ProkerRow[]>(initialPrograms);
  const [editing, setEditing] = useState<Partial<ProkerRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [filterDinas, setFilterDinas] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setPrograms(initialPrograms);
  }, [initialPrograms]);

  const dinasMap = useMemo(
    () => new Map(dinasList.map((d) => [d.id, d.nama_singkat])),
    [dinasList]
  );

  const countByDinas = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of programs) {
      if (p.dinas_id) {
        counts.set(p.dinas_id, (counts.get(p.dinas_id) ?? 0) + 1);
      }
    }
    return counts;
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return programs.filter((p) => {
      const okDinas = filterDinas === "ALL" || p.dinas_id === filterDinas;
      const okStatus = filterStatus === "ALL" || p.status === filterStatus;
      const okSearch =
        !q ||
        p.nama.toLowerCase().includes(q) ||
        (p.deskripsi || "").toLowerCase().includes(q) ||
        (p.lokasi || "").toLowerCase().includes(q) ||
        (p.kategori || "").toLowerCase().includes(q);
      return okDinas && okStatus && okSearch;
    });
  }, [programs, filterDinas, filterStatus, searchQuery]);

  const openNew = () => {
    setSaveError(null);
    setEditing({
      nama: "",
      slug: "",
      kategori: "",
      dinas_id:
        filterDinas !== "ALL" ? filterDinas : (dinasList[0]?.id ?? null),
      deskripsi: "",
      tanggal: "",
      lokasi: "",
      target_audience: "",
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
    setSaveError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const basePayload = {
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

      const fullPayload = {
        ...basePayload,
        kategori: (editing.kategori || "Umum").trim(),
        target_audience: (editing.target_audience || "").trim(),
      };

      const performWrite = async (payload: Record<string, unknown>) => {
        if (editing.id) {
          return supabase
            .from("programs")
            .update(payload)
            .eq("id", editing.id)
            .select("*")
            .single();
        }
        return supabase.from("programs").insert(payload).select("*").single();
      };

      let { data, error } = await performWrite(fullPayload);
      if (
        error &&
        (error.message.includes("column") ||
          error.message.includes("schema cache"))
      ) {
        ({ data, error } = await performWrite(basePayload));
      }

      if (error) {
        setSaveError(`Gagal menyimpan program kerja: ${error.message}`);
        return;
      }

      if (data) {
        const saved = data as ProkerRow;
        setPrograms((prev) =>
          editing.id
            ? prev.map((item) => (item.id === editing.id ? saved : item))
            : [saved, ...prev]
        );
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
    const { error } = await supabase.from("programs").delete().eq("id", id);
    if (!error) {
      setPrograms((prev) => prev.filter((item) => item.id !== id));
    }
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

      {/* Filter Dinas, Status, & Pencarian */}
      <Card className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-body)]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama proker, lokasi, kategori..."
              className="pl-9"
              aria-label="Cari program kerja"
            />
          </div>
          <Select
            value={filterDinas}
            onChange={(e) => setFilterDinas(e.target.value)}
            aria-label="Filter Dinas atau Biro"
          >
            <option value="ALL">
              Semua Dinas &amp; Biro ({programs.length})
            </option>
            {dinasList.map((d) => (
              <option key={d.id} value={d.id}>
                {d.jenis} {d.nama_singkat} ({countByDinas.get(d.id) ?? 0})
              </option>
            ))}
          </Select>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter Status Program Kerja"
          >
            <option value="ALL">Semua Status</option>
            <option value="Akan Datang">Akan Datang</option>
            <option value="Berjalan">Berjalan</option>
            <option value="Terlaksana">Terlaksana</option>
          </Select>
        </div>
        <p className="text-xs text-[var(--color-body)]">
          Menampilkan <strong>{filteredPrograms.length}</strong> dari{" "}
          <strong>{programs.length}</strong> program kerja
        </p>
      </Card>

      {editing && !isReadOnly && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            {editing.id ? "Edit Program Kerja" : "Tambah Program Kerja"}
          </h2>
          {saveError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {saveError}
            </div>
          )}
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
                <label className="text-sm font-medium">
                  Kategori (Opsional)
                </label>
                <Input
                  value={editing.kategori || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, kategori: e.target.value })
                  }
                  placeholder="Contoh: Pendidikan & Riset"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Sasaran Peserta (Opsional)
                </label>
                <Input
                  value={editing.target_audience || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, target_audience: e.target.value })
                  }
                  placeholder="Contoh: Mahasiswa FTI UNAND"
                />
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
        {filteredPrograms.map((p) => (
          <Card key={p.id} className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap gap-1.5">
                <Badge>{p.dinas_id ? dinasMap.get(p.dinas_id) ?? "Dinas" : "Kabinet"}</Badge>
                <Badge variant="outline">{p.status}</Badge>
                <Badge variant={p.is_published ? "success" : "accent"}>
                  {p.is_published ? "Published" : "Draft"}
                </Badge>
                {p.is_featured && <Badge variant="accent">Unggulan</Badge>}
              </div>
              <h3 className="font-semibold text-[var(--color-heading)]">{p.nama}</h3>
              <p className="text-xs text-[var(--color-body)]">
                {p.tanggal} {p.lokasi ? `• ${p.lokasi}` : ""}
              </p>
            </div>
            {!isReadOnly && (
              <div className="flex gap-1 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSaveError(null);
                    setEditing(p);
                  }}
                >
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
