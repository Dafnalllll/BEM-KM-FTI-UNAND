"use client";

import React, { useMemo, useState } from "react";
import { Search, MapPin, Calendar } from "lucide-react";
import type { PublicDinas, PublicProgram } from "@/lib/seed/vismayakriya-fallback";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";

export function ProgramFilterList({
  programs,
  dinas,
  cardStyle,
}: {
  programs: PublicProgram[];
  dinas: PublicDinas[];
  cardStyle?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedDinas, setSelectedDinas] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const filtered = useMemo(() => {
    return programs.filter((p) => {
      const matchQuery =
        !query ||
        p.nama.toLowerCase().includes(query.toLowerCase()) ||
        p.deskripsi.toLowerCase().includes(query.toLowerCase());
      const matchDinas =
        selectedDinas === "ALL" || p.dinas_id === selectedDinas;
      const matchStatus =
        selectedStatus === "ALL" || p.status === selectedStatus;
      return matchQuery && matchDinas && matchStatus;
    });
  }, [programs, query, selectedDinas, selectedStatus]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-body)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama program kerja..."
            className="pl-10"
          />
        </div>
        <Select
          value={selectedDinas}
          onChange={(e) => setSelectedDinas(e.target.value)}
          aria-label="Filter Dinas atau Biro"
        >
          <option value="ALL">Semua Dinas &amp; Biro</option>
          {dinas.map((d) => (
            <option key={d.id} value={d.id}>
              {d.jenis} {d.nama_singkat}
            </option>
          ))}
        </Select>
        <Select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          aria-label="Filter Status Program Kerja"
        >
          <option value="ALL">Semua Status</option>
          <option value="Akan Datang">Akan Datang</option>
          <option value="Berjalan">Berjalan</option>
          <option value="Terlaksana">Terlaksana</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card cardStyle={cardStyle} className="text-center py-12">
          <p className="text-sm text-[var(--color-body)]">
            Tidak ada program kerja yang sesuai dengan filter saat ini.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <Card key={p.id} cardStyle={cardStyle} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Badge>{p.dinas_nama}</Badge>
                  <Badge
                    variant={
                      p.status === "Terlaksana"
                        ? "success"
                        : p.status === "Berjalan"
                        ? "accent"
                        : "outline"
                    }
                  >
                    {p.status}
                  </Badge>
                </div>
                <h2 className="font-semibold text-base text-[var(--color-heading)]">
                  {p.nama}
                </h2>
                <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                  {p.deskripsi}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[var(--color-card-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-body)]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  {p.tanggal || "Jadwal menyusul"}
                </span>
                {p.lokasi && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                    {p.lokasi}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
