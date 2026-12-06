"use client";

import React, { useState } from "react";

const ORMAWA_ITEMS = [
  {
    id: "hmif",
    nama: "HMIF UNAND",
    jenis: "Himpunan",
    scope: "Departemen Informatika (S1 Teknik Informatika)",
    logo: "/vismayakriya/himpunan/hmif.webp",
  },
  {
    id: "hmsi",
    nama: "HMSI UNAND",
    jenis: "Himpunan",
    scope: "Departemen Sistem Informasi (S1 Sistem Informasi)",
    logo: "/vismayakriya/himpunan/hmsi.webp",
  },
  {
    id: "himatekom",
    nama: "HIMATEKOM UNAND",
    jenis: "Himpunan",
    scope: "Departemen Teknik Komputer (S1 Teknik Komputer)",
    logo: "/vismayakriya/himpunan/himatekom.webp",
  },
  {
    id: "dpm",
    nama: "DPM FTI UNAND",
    jenis: "UKM",
    scope: "Lembaga Legislatif & Pengawasan Mahasiswa FTI",
    logo: "/vismayakriya/ukm/dpm.webp",
  },
  {
    id: "fsi",
    nama: "FSI FTI UNAND",
    jenis: "UKM",
    scope: "Unit Kegiatan Kerohanian Islam FTI",
    logo: "/vismayakriya/ukm/fsi.webp",
  },
  {
    id: "tectona",
    nama: "TECTONA FTI",
    jenis: "UKM",
    scope: "Unit Kegiatan Pecinta Alam & Kebencanaan",
    logo: "/vismayakriya/ukm/tectona.webp",
  },
];

export function OrmawaSection() {
  const [filter, setFilter] = useState<"ALL" | "Himpunan" | "UKM">("ALL");

  const items = ORMAWA_ITEMS.filter(
    (o) => filter === "ALL" || o.jenis === filter
  );

  return (
    <section
      id="ormawa-fti"
      className="section section-dark-alt"
      style={{ background: "var(--vk-surface-alt)", padding: "5rem 0" }}
    >
      <div className="container">
        <div className="section-header">
          <div className="section-tag">KELUARGA MAHASISWA FTI</div>
          <h2 className="section-title">Himpunan &amp; UKM di FTI UNAND</h2>
          <p className="section-subtitle">
            Sinergi 3 Himpunan Mahasiswa Jurusan dan 3 Unit Kegiatan Mahasiswa di lingkungan Fakultas Teknologi Informasi Universitas Andalas.
          </p>
          <div className="section-divider" />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginBottom: "2.5rem",
          }}
        >
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className={`btn btn-sm ${filter === "ALL" ? "btn-primary" : "btn-secondary"}`}
          >
            Semua Lembaga (6)
          </button>
          <button
            type="button"
            onClick={() => setFilter("Himpunan")}
            className={`btn btn-sm ${filter === "Himpunan" ? "btn-primary" : "btn-secondary"}`}
          >
            3 Himpunan Mahasiswa
          </button>
          <button
            type="button"
            onClick={() => setFilter("UKM")}
            className={`btn btn-sm ${filter === "UKM" ? "btn-primary" : "btn-secondary"}`}
          >
            3 UKM FTI
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((o) => (
            <div
              key={o.id}
              className="card card-dark p-6 text-center space-y-3"
              style={{
                background: "var(--vk-card)",
                border: "1px solid var(--vk-border)",
                borderRadius: "12px",
              }}
            >
              <div
                style={{
                  width: "76px",
                  height: "76px",
                  margin: "0 auto",
                  borderRadius: "14px",
                  background: "var(--vk-surface)",
                  border: "1px solid var(--vk-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.65rem",
                }}
              >
                <img
                  src={o.logo}
                  alt={o.nama}
                  style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                />
              </div>
              <div>
                <span className="badge badge-status-ongoing">{o.jenis}</span>
              </div>
              <h3 className="text-lg font-bold text-[var(--vk-navy)]">
                {o.nama}
              </h3>
              <p className="text-sm text-[var(--vk-body-text)]">{o.scope}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
