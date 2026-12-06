"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { PublicDinas, PublicStaff } from "@/lib/seed/vismayakriya-fallback";

export function DinasListClient({
  dinas,
  staff,
}: {
  dinas: PublicDinas[];
  staff: PublicStaff[];
}) {
  const [activeFilter, setActiveFilter] = useState<"all" | "Dinas" | "Biro">("all");

  const dinasCount = dinas.filter((d) => d.jenis === "Dinas").length;
  const biroCount = dinas.filter((d) => d.jenis === "Biro").length;

  const staffCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of staff) {
      if (s.dinas_id) {
        map.set(s.dinas_id, (map.get(s.dinas_id) ?? 0) + 1);
      }
    }
    return map;
  }, [staff]);

  const filteredDepts = useMemo(() => {
    if (activeFilter === "all") return dinas;
    return dinas.filter((d) => d.jenis === activeFilter);
  }, [dinas, activeFilter]);

  return (
    <div className="departments-page">
      {/* Sub-Hero Banner */}
      <section className="section subhero-banner">
        <div className="container text-center" style={{ textAlign: "center" }}>
          <div className="section-tag">Struktur Pelaksana</div>
          <h1
            className="section-title"
            style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", color: "var(--vk-navy)" }}
          >
            Dinas &amp; Biro Kabinet
          </h1>
          <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
            Mengenal {dinasCount} Dinas dan {biroCount} Biro yang mendedikasikan energi, keahlian, dan komitmen bagi kemaslahatan Keluarga Mahasiswa Fakultas Teknologi Informasi.
          </p>
          <div className="section-divider" />
        </div>
      </section>

      {/* CATALOG SECTION */}
      <section className="section section-dark-alt">
        <div className="container">
          {/* Filter Tabs */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "0.75rem",
              marginBottom: "3rem",
              flexWrap: "wrap",
            }}
          >
            <button
              className={`pill-btn ${activeFilter === "all" ? "active" : ""} dept-filter-btn`}
              type="button"
              onClick={() => setActiveFilter("all")}
            >
              Semua Entitas ({dinas.length})
            </button>
            <button
              className={`pill-btn ${activeFilter === "Dinas" ? "active" : ""} dept-filter-btn`}
              type="button"
              onClick={() => setActiveFilter("Dinas")}
            >
              {dinasCount} Dinas
            </button>
            <button
              className={`pill-btn ${activeFilter === "Biro" ? "active" : ""} dept-filter-btn`}
              type="button"
              onClick={() => setActiveFilter("Biro")}
            >
              {biroCount} Biro
            </button>
          </div>

          {/* Departments Grid */}
          <div className="departments-grid" id="depts-grid-container">
            {filteredDepts.map((d) => {
              const heads = [d.ketua_nama, d.wakil_nama].filter(Boolean).join(" & ");
              const count = staffCountMap.get(d.id) ?? 0;

              return (
                <Link
                  key={d.id}
                  href={`/dinas/${d.slug}`}
                  className="dept-card"
                  data-slug={d.slug}
                  data-type={d.jenis}
                >
                  <div className="dept-header">
                    <div className="dept-logo-wrap">
                      {d.ikon_url && (
                        <img
                          src={d.ikon_url}
                          alt={d.nama}
                          className="dept-logo"
                          loading="lazy"
                        />
                      )}
                    </div>
                    <div className="dept-identity">
                      <span className="dept-type">{d.jenis}</span>
                      <h3 className="dept-acronym">{d.nama_singkat}</h3>
                    </div>
                  </div>

                  {/* Darker primary blue, semibold */}
                  <div
                    className="dept-name"
                    style={{ color: "var(--vk-primary-dark)", fontWeight: 600 }}
                  >
                    {d.nama}
                  </div>
                  <p className="dept-desc">{d.subjudul || d.deskripsi}</p>

                  <div className="dept-meta-footer">
                    <div className="dept-head-info">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--vk-primary-dark)"
                        strokeWidth="2"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span>{heads || "Pimpinan Unit"}</span>
                    </div>
                    <div>
                      <span style={{ color: "var(--vk-primary-dark)", fontWeight: 600 }}>
                        {count} Staf
                      </span>
                    </div>
                  </div>

                  <div style={{ marginTop: "1.25rem" }}>
                    <span
                      className="btn btn-outline btn-sm view-dept-detail-btn"
                      style={{ width: "100%" }}
                    >
                      <span>Lihat Profil &amp; Staf</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
