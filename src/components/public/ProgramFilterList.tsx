"use client";

import React, { useMemo, useState } from "react";
import type { PublicDinas, PublicProgram } from "@/lib/seed/vismayakriya-fallback";
import { ProgramModal } from "./ProgramModal";

const CATEGORIES = [
  "all",
  "Pendidikan & Riset",
  "Teknologi",
  "Advokasi & Kesejahteraan",
  "Kewirausahaan",
  "Pengabdian Masyarakat",
  "Internal & Kelembagaan",
  "Kajian & Pergerakan",
  "Media & Komunikasi",
  "Administrasi",
];

function getStatusBadgeClass(status: string): string {
  if (status === "Terlaksana") return "badge-status-completed";
  if (status === "Berjalan") return "badge-status-ongoing";
  return "badge-status-upcoming";
}

export function ProgramFilterList({
  programs,
  dinas,
}: {
  programs: PublicProgram[];
  dinas: PublicDinas[];
}) {
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [selectedProker, setSelectedProker] = useState<PublicProgram | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      const okDept =
        dept === "all" ||
        p.dinas_slug.toLowerCase() === dept.toLowerCase() ||
        p.dinas_id === dept;
      const okCat =
        category === "all" ||
        (p.kategori || "").toLowerCase().includes(category.toLowerCase());
      const okStatus = status === "all" || p.status === status;
      const q = search.trim().toLowerCase();
      const okQ =
        !q ||
        p.nama.toLowerCase().includes(q) ||
        p.deskripsi.toLowerCase().includes(q) ||
        p.dinas_nama.toLowerCase().includes(q) ||
        (p.tags ?? []).some((t) => t.toLowerCase().includes(q));
      return okDept && okCat && okStatus && okQ;
    });
  }, [programs, search, dept, status, category]);

  return (
    <>
      <div className="filter-bar">
        {/* Row 1: Search & Dropdowns */}
        <div className="filter-top-row">
          <div className="search-input-wrap">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              id="proker-search-input"
              className="search-input"
              placeholder="Cari program kerja, kata kunci, atau tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            id="proker-dept-select"
            className="select-filter"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            aria-label="Filter Dinas atau Biro"
          >
            <option value="all">Semua Dinas &amp; Biro</option>
            {dinas.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.jenis} {d.nama_singkat}
              </option>
            ))}
          </select>

          <select
            id="proker-status-select"
            className="select-filter"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter Status Program Kerja"
          >
            <option value="all">Semua Status</option>
            <option value="Berjalan">Sedang Berjalan</option>
            <option value="Terlaksana">Terlaksana</option>
            <option value="Akan Datang">Akan Datang</option>
          </select>
        </div>

        {/* Row 2: Category Pills */}
        <div className="filter-pills" id="proker-category-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`pill-btn ${category === c ? "active" : ""}`}
              type="button"
              onClick={() => setCategory(c)}
            >
              {c === "all" ? "Semua Kategori" : c}
            </button>
          ))}
        </div>
      </div>

      {/* Counter */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          color: "var(--vk-body-text)",
          fontSize: "0.9rem",
        }}
      >
        <div>
          Menampilkan{" "}
          <span
            id="proker-counter"
            style={{ color: "var(--vk-primary-dark)", fontWeight: 700 }}
          >
            {filteredPrograms.length}
          </span>{" "}
          program kerja
        </div>
      </div>

      {/* Programs Grid */}
      <div className="programs-grid" id="proker-grid-container">
        {filteredPrograms.length === 0 ? (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "4rem 1.5rem",
              background: "var(--vk-card)",
              borderRadius: "12px",
              border: "1px dashed var(--vk-border-hover)",
            }}
          >
            <h3
              style={{
                fontSize: "1.25rem",
                fontWeight: 600,
                color: "var(--vk-navy)",
                marginBottom: "0.5rem",
              }}
            >
              Tidak Ada Program yang Sesuai
            </h3>
            <p
              style={{
                color: "var(--vk-body-text)",
                fontSize: "0.9rem",
                maxWidth: "420px",
                margin: "0 auto",
              }}
            >
              Silakan sesuaikan kata kunci pencarian atau ubah filter dinas dan kategori.
            </p>
          </div>
        ) : (
          filteredPrograms.map((p) => (
            <div
              key={p.id}
              className="proker-card"
              onClick={() => {
                setSelectedProker(p);
                setModalOpen(true);
              }}
            >
              <div className="proker-thumb-wrap">
                {p.dokumentasi_url ? (
                  <img
                    src={p.dokumentasi_url}
                    alt={p.nama}
                    className="proker-thumb"
                    loading="lazy"
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      background: "var(--vk-surface-alt)",
                      color: "var(--vk-primary-dark)",
                    }}
                  >
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                      Dokumentasi Segera Hadir
                    </span>
                  </div>
                )}
                <div className="proker-overlay-badges">
                  <span className={`badge ${getStatusBadgeClass(p.status)}`}>
                    {p.status}
                  </span>
                  {p.kategori && (
                    <span
                      className="tag-dept"
                      style={{
                        background: "rgba(251, 252, 254, 0.94)",
                        color: "var(--vk-primary-dark)",
                        border: "1px solid var(--vk-border)",
                      }}
                    >
                      {p.kategori}
                    </span>
                  )}
                </div>
              </div>

              <div className="proker-body">
                <span className="tag-dept proker-dept-badge">{p.dinas_nama}</span>
                <h3 className="proker-title">{p.nama}</h3>
                <p className="proker-desc">{p.deskripsi}</p>

                {(p.tags ?? []).length > 0 && (
                  <div className="proker-tags">
                    {(p.tags ?? []).slice(0, 3).map((t, idx) => (
                      <span
                        key={idx}
                        className="tag-dept"
                        style={{ fontSize: "0.7rem", padding: "0.15rem 0.45rem" }}
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="proker-footer">
                  <span>{p.tanggal || "Jadwal menyusul"}</span>
                  <button
                    className="btn btn-primary btn-sm view-proker-modal-btn"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProker(p);
                      setModalOpen(true);
                    }}
                  >
                    <span>Detail</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ProgramModal
        proker={selectedProker}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedProker(null);
        }}
      />
    </>
  );
}
