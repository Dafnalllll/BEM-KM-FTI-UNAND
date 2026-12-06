"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, AlertTriangle, Lock, Globe } from "lucide-react";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";
import type { UserProfile } from "@/lib/auth/roles";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { findScheduleConflicts, type EventCategory } from "@/lib/calendar/utils";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface EventRow {
  id: string;
  judul: string;
  deskripsi: string;
  mulai: string;
  selesai: string;
  lokasi: string;
  kategori: EventCategory;
  dinas_id: string | null;
  link: string;
  visibility: "Publik" | "Internal";
  status: "Draft" | "Published";
}

function toDatetimeLocal(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function KalenderManager({
  kabinetId,
  profile,
  dinasList,
  initialEvents,
  isReadOnly,
}: {
  kabinetId: string;
  profile: UserProfile;
  dinasList: PublicDinas[];
  initialEvents: EventRow[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Partial<EventRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const isSuperAdmin = profile.role === "SUPER_ADMIN";
  const dinasMap = new Map(dinasList.map((d) => [d.id, d.nama_singkat]));

  const conflicts = useMemo(() => {
    if (!editing?.mulai || !editing?.selesai) return [];
    return findScheduleConflicts(
      { id: editing.id, mulai: editing.mulai, selesai: editing.selesai },
      initialEvents
    );
  }, [editing, initialEvents]);

  const canModifyEvent = (ev: EventRow) => {
    if (isReadOnly) return false;
    if (isSuperAdmin) return true;
    return profile.dinas_id !== null && ev.dinas_id === profile.dinas_id;
  };

  const openNew = () => {
    setEditing({
      judul: "",
      deskripsi: "",
      mulai: "",
      selesai: "",
      lokasi: "",
      kategori: "Kegiatan BEM",
      dinas_id: isSuperAdmin ? dinasList[0]?.id ?? null : profile.dinas_id,
      link: "",
      visibility: "Internal",
      status: "Draft",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || isReadOnly) return;
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const payload = {
        kabinet_id: kabinetId,
        judul: (editing.judul || "").trim(),
        deskripsi: (editing.deskripsi || "").trim(),
        mulai: new Date(editing.mulai!).toISOString(),
        selesai: new Date(editing.selesai!).toISOString(),
        lokasi: (editing.lokasi || "").trim(),
        kategori: editing.kategori || "Kegiatan BEM",
        dinas_id: isSuperAdmin ? editing.dinas_id || null : profile.dinas_id,
        link: (editing.link || "").trim(),
        visibility: editing.visibility || "Internal",
        status: editing.status || "Draft",
        created_by: profile.id,
      };

      const { error } = editing.id
        ? await supabase.from("events").update(payload).eq("id", editing.id)
        : await supabase.from("events").insert(payload);

      if (error) {
        setMsg(`Gagal menyimpan kegiatan: ${error.message}`);
        return;
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setEditing(null);
      setMsg("Kegiatan kalender berhasil disimpan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, judul: string) => {
    if (!confirm(`Hapus kegiatan "${judul}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("events").delete().eq("id", id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Manajemen Kalender FTI
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            {isSuperAdmin
              ? "Kelola seluruh kegiatan publik & internal fakultas."
              : "Anda dapat melihat semua jadwal internal/publik dan mengelola jadwal dinas Anda."}
          </p>
        </div>
        {!isReadOnly && (
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            Tambah Kegiatan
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
            {editing.id ? "Edit Kegiatan" : "Tambah Kegiatan Baru"}
          </h2>

          {conflicts.length > 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>Peringatan Bentrok Jadwal:</strong> Waktu ini bertabrakan dengan{" "}
                {conflicts.map((c) => `"${c.judul}"`).join(", ")}.
              </div>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Judul Kegiatan</label>
                <Input
                  required
                  value={editing.judul || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, judul: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Kategori</label>
                <Select
                  value={editing.kategori || "Kegiatan BEM"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      kategori: e.target.value as EventCategory,
                    })
                  }
                >
                  <option value="Akademik">Akademik</option>
                  <option value="Kegiatan BEM">Kegiatan BEM</option>
                  <option value="Himpunan/UKM">Himpunan/UKM</option>
                  <option value="Libur">Libur</option>
                  <option value="Lainnya">Lainnya</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Waktu Mulai</label>
                <Input
                  type="datetime-local"
                  required
                  value={toDatetimeLocal(editing.mulai || "")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      mulai: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : "",
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Waktu Selesai</label>
                <Input
                  type="datetime-local"
                  required
                  value={toDatetimeLocal(editing.selesai || "")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      selesai: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : "",
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Lokasi</label>
                <Input
                  value={editing.lokasi || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, lokasi: e.target.value })
                  }
                />
              </div>
              {isSuperAdmin && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Dinas Penyelenggara</label>
                  <Select
                    value={editing.dinas_id || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, dinas_id: e.target.value || null })
                    }
                  >
                    <option value="">Umum / Fakultas</option>
                    {dinasList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.jenis} {d.nama_singkat}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Visibilitas</label>
                <Select
                  value={editing.visibility || "Internal"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      visibility: e.target.value as "Publik" | "Internal",
                    })
                  }
                >
                  <option value="Internal">Internal (Hanya Pengurus)</option>
                  <option value="Publik">Publik (Tampil di Kalender FTI)</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={editing.status || "Draft"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as "Draft" | "Published",
                    })
                  }
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </Select>
              </div>
            </div>

            <Textarea
              rows={3}
              placeholder="Deskripsi kegiatan"
              value={editing.deskripsi || ""}
              onChange={(e) =>
                setEditing({ ...editing, deskripsi: e.target.value })
              }
            />

            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Kegiatan"}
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

      <div className="space-y-3">
        {initialEvents.map((ev) => (
          <Card key={ev.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge>{ev.kategori}</Badge>
                <Badge variant={ev.visibility === "Publik" ? "success" : "warning"}>
                  {ev.visibility === "Publik" ? (
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" /> Publik
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3 w-3" /> Internal
                    </span>
                  )}
                </Badge>
                <Badge variant="outline">{ev.status}</Badge>
                {ev.dinas_id && (
                  <Badge variant="outline">
                    {dinasMap.get(ev.dinas_id) ?? "Dinas"}
                  </Badge>
                )}
              </div>
              <h3 className="font-semibold text-[var(--color-heading)]">
                {ev.judul}
              </h3>
              <p className="text-xs text-[var(--color-body)]">
                {new Date(ev.mulai).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}{" "}
                {ev.lokasi ? `• ${ev.lokasi}` : ""}
              </p>
            </div>
            {canModifyEvent(ev) && (
              <div className="flex gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(ev)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(ev.id, ev.judul)}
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
