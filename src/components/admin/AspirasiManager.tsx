"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ExternalLink, Save } from "lucide-react";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AspirasiRow {
  id: string;
  tracking_code: string;
  nama: string;
  kategori: string;
  subjek: string;
  pesan: string;
  attachment_path: string | null;
  status: "Baru" | "Diproses" | "Ditindaklanjuti" | "Selesai" | "Ditolak";
  assigned_dinas_id: string | null;
  internal_notes: string;
  public_reply: string;
  created_at: string;
}

export function AspirasiManager({
  initialItems,
  dinasList,
  isReadOnly,
}: {
  initialItems: AspirasiRow[];
  dinasList: PublicDinas[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<AspirasiRow[]>(initialItems);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selected, setSelected] = useState<AspirasiRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const counts = useMemo(() => {
    const map = {
      total: items.length,
      Baru: 0,
      Diproses: 0,
      Ditindaklanjuti: 0,
      Selesai: 0,
      Ditolak: 0,
    };
    for (const item of items) {
      if (item.status === "Baru") map.Baru++;
      else if (item.status === "Diproses") map.Diproses++;
      else if (item.status === "Ditindaklanjuti") map.Ditindaklanjuti++;
      else if (item.status === "Selesai") map.Selesai++;
      else if (item.status === "Ditolak") map.Ditolak++;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const okQ =
        !query ||
        item.tracking_code.toLowerCase().includes(query.toLowerCase()) ||
        item.subjek.toLowerCase().includes(query.toLowerCase());
      const okS = statusFilter === "ALL" || item.status === statusFilter;
      return okQ && okS;
    });
  }, [items, query, statusFilter]);

  const handleOpenAttachment = async (path: string) => {
    const res = await fetch(
      `/api/admin/aspirations/attachment?path=${encodeURIComponent(path)}`
    );
    const data = await res.json();
    if (res.ok && data.signedUrl) {
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || isReadOnly) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/aspirations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: selected.status,
          assigned_dinas_id: selected.assigned_dinas_id || null,
          internal_notes: selected.internal_notes || "",
          public_reply: selected.public_reply || "",
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.aspiration) {
        setMsg({
          type: "error",
          text: data.error || "Gagal memperbarui tindak lanjut aspirasi.",
        });
        return;
      }

      const updated = data.aspiration as AspirasiRow;
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      setSelected(updated);
      setMsg({
        type: "success",
        text: `Aspirasi ${updated.tracking_code} berhasil diperbarui ke status "${updated.status}".`,
      });
      router.refresh();
    } catch {
      setMsg({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan tindak lanjut.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-heading)]">
          Kotak Aspirasi Mahasiswa
        </h1>
        <p className="text-sm text-[var(--color-body)]">
          Tinjau laporan masuk, catat tindak lanjut internal, dan kirim balasan publik.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          ["Total", counts.total],
          ["Baru", counts.Baru],
          ["Diproses", counts.Diproses],
          ["Ditindaklanjuti", counts.Ditindaklanjuti],
          ["Selesai", counts.Selesai],
          ["Ditolak", counts.Ditolak],
        ].map(([label, val]) => (
          <Card key={String(label)} className="p-4 text-center">
            <p className="text-2xl font-bold text-[var(--color-primary-dark)]">
              {val}
            </p>
            <p className="text-xs text-[var(--color-body)]">{label}</p>
          </Card>
        ))}
      </div>

      {msg && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            msg.type === "error"
              ? "border-red-300 bg-red-50 text-red-800"
              : "border-[var(--color-card-border)] bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Search & Filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-body)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode lacak atau subjek..."
            className="pl-10"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Semua Status</option>
          <option value="Baru">Baru</option>
          <option value="Diproses">Diproses</option>
          <option value="Ditindaklanjuti">Ditindaklanjuti</option>
          <option value="Selesai">Selesai</option>
          <option value="Ditolak">Ditolak</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* List */}
        <div className="lg:col-span-6 space-y-3">
          {filtered.length === 0 ? (
            <Card className="text-center py-10 text-sm text-[var(--color-body)]">
              Belum ada aspirasi yang sesuai filter.
            </Card>
          ) : (
            filtered.map((item) => (
              <Card
                key={item.id}
                onClick={() => setSelected(item)}
                className={`cursor-pointer p-4 space-y-1.5 ${
                  selected?.id === item.id
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]/35"
                    : "hover:border-[var(--color-primary)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--color-primary-dark)]">
                    {item.tracking_code}
                  </span>
                  <Badge
                    variant={
                      item.status === "Selesai"
                        ? "success"
                        : item.status === "Ditolak"
                        ? "danger"
                        : "accent"
                    }
                  >
                    {item.status}
                  </Badge>
                </div>
                <h3 className="font-semibold text-sm text-[var(--color-heading)]">
                  {item.subjek}
                </h3>
                <p className="text-xs text-[var(--color-body)]">
                  {item.kategori} • Oleh: {item.nama || "Anonim"} •{" "}
                  {new Date(item.created_at).toLocaleDateString("id-ID")}
                </p>
              </Card>
            ))
          )}
        </div>

        {/* Detail Editor */}
        <div className="lg:col-span-6">
          {selected ? (
            <Card className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--color-card-border)] pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[var(--color-primary-dark)]">
                    {selected.tracking_code}
                  </span>
                  <h2 className="text-lg font-bold text-[var(--color-heading)]">
                    {selected.subjek}
                  </h2>
                </div>
                {selected.attachment_path && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleOpenAttachment(selected.attachment_path!)
                    }
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Lihat Lampiran
                  </Button>
                )}
              </div>

              <div className="rounded-lg bg-[var(--color-page-bg)] p-3.5 text-sm text-[var(--color-body)] whitespace-pre-wrap">
                {selected.pesan}
              </div>

              <form onSubmit={handleSave} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Status</label>
                    <Select
                      disabled={isReadOnly}
                      value={selected.status}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          status: e.target.value as AspirasiRow["status"],
                        })
                      }
                    >
                      <option value="Baru">Baru</option>
                      <option value="Diproses">Diproses</option>
                      <option value="Ditindaklanjuti">Ditindaklanjuti</option>
                      <option value="Selesai">Selesai</option>
                      <option value="Ditolak">Ditolak</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Tugaskan ke Dinas</label>
                    <Select
                      disabled={isReadOnly}
                      value={selected.assigned_dinas_id || ""}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          assigned_dinas_id: e.target.value || null,
                        })
                      }
                    >
                      <option value="">Belum ditugaskan</option>
                      {dinasList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.jenis} {d.nama_singkat}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">
                    Catatan Internal (Tidak tampil ke publik)
                  </label>
                  <Textarea
                    rows={2}
                    disabled={isReadOnly}
                    value={selected.internal_notes || ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        internal_notes: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">
                    Balasan Publik (Tampil di halaman Lacak Aspirasi)
                  </label>
                  <Textarea
                    rows={3}
                    disabled={isReadOnly}
                    value={selected.public_reply || ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        public_reply: e.target.value,
                      })
                    }
                  />
                </div>

                {!isReadOnly && (
                  <Button type="submit" disabled={saving}>
                    <Save className="h-4 w-4" />
                    {saving ? "Menyimpan..." : "Simpan Tindak Lanjut"}
                  </Button>
                )}
              </form>
            </Card>
          ) : (
            <Card className="text-center py-12 text-sm text-[var(--color-body)]">
              Pilih salah satu aspirasi di sebelah kiri untuk melihat detail dan membalas.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
