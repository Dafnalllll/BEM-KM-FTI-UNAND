"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import type { PublicProgram } from "@/lib/seed/vismayakriya-fallback";

function getStatusBadgeClass(status?: string): string {
  if (status === "Terlaksana") return "badge-status-completed";
  if (status === "Berjalan") return "badge-status-ongoing";
  return "badge-status-upcoming";
}

export function ProgramModal({
  proker,
  isOpen,
  onClose,
}: {
  proker: PublicProgram | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !proker) return null;

  const objectives =
    proker.objectives && proker.objectives.length > 0
      ? proker.objectives
      : [
          "Meningkatkan efisiensi dan transparansi alur kerja keorganisasian.",
          "Memberikan dampak nyata dan terukur bagi seluruh civitas akademika FTI.",
        ];

  const tags =
    proker.tags && proker.tags.length > 0
      ? proker.tags
      : [proker.dinas_nama || "Kabinet", proker.status];

  return (
    <div
      className="vismayakriya-page modal-overlay open"
      id="program-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(31, 51, 71, 0.55)",
        zIndex: 1100,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "1.5rem 1rem",
        boxSizing: "border-box",
        overflowY: "auto",
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).id === "program-modal-overlay") onClose();
      }}
    >
      <div
        className="modal-dialog"
        style={{
          width: "100%",
          maxWidth: "1020px",
          maxHeight: "90vh",
          background: "var(--vk-card)",
          border: "1px solid var(--vk-border)",
          borderRadius: "12px",
          boxShadow: "0 16px 40px rgba(31, 51, 71, 0.16)",
          overflowY: "auto",
          color: "var(--vk-navy)",
          position: "relative",
          margin: "auto",
          boxSizing: "border-box",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "2rem 2.25rem 1.5rem",
            borderBottom: "1px solid var(--vk-border)",
            background: "var(--vk-surface)",
          }}
        >
          <div style={{ marginBottom: "1.25rem" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "var(--vk-primary-dark)",
                fontWeight: 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: 0,
              }}
            >
              <span>&larr;</span> Tutup Detail Program Kerja
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2rem",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "center",
                  flexWrap: "wrap",
                  marginBottom: "0.85rem",
                }}
              >
                <span
                  className={`badge ${getStatusBadgeClass(proker.status)}`}
                  style={{
                    padding: "0.3rem 0.75rem",
                    fontSize: "0.78rem",
                    borderRadius: "6px",
                  }}
                >
                  {proker.status}
                </span>
                <span
                  style={{
                    background: "var(--vk-soft-blue)",
                    color: "#ffffff",
                    padding: "0.3rem 0.75rem",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  {proker.kategori || "Program Kerja"}
                </span>
                <span
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--vk-primary-dark)",
                    fontWeight: 600,
                  }}
                >
                  &bull; {proker.dinas_nama}
                </span>
              </div>

              <h1
                style={{
                  fontSize: "clamp(1.5rem, 3vw, 2rem)",
                  fontWeight: 700,
                  color: "var(--vk-navy)",
                  lineHeight: 1.25,
                  marginBottom: "0.75rem",
                  letterSpacing: "-0.015em",
                }}
              >
                {proker.nama}
              </h1>

              <p
                style={{
                  color: "var(--vk-body-text)",
                  fontSize: "0.95rem",
                  lineHeight: 1.65,
                  margin: 0,
                  fontWeight: 400,
                }}
              >
                {proker.deskripsi}
              </p>
            </div>

            {proker.dokumentasi_url && (
              <div
                style={{
                  borderRadius: "12px",
                  overflow: "hidden",
                  border: "1px solid var(--vk-border)",
                  height: "210px",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <img
                  src={proker.dokumentasi_url}
                  alt={proker.nama}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            padding: "2rem 2.25rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "1.75rem",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "1.25rem",
                background: "var(--vk-surface)",
                border: "1px solid var(--vk-border)",
                borderRadius: "12px",
                padding: "1.15rem 1.35rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--vk-primary-dark)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "0.3rem",
                  }}
                >
                  Waktu / Periode
                </div>
                <div
                  style={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                  }}
                >
                  {proker.tanggal || "Sepanjang Periode"}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--vk-primary-dark)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "0.3rem",
                  }}
                >
                  Lokasi Kegiatan
                </div>
                <div
                  style={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                  }}
                >
                  {proker.lokasi || "Fakultas Teknologi Informasi"}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--vk-primary-dark)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "0.3rem",
                  }}
                >
                  Sasaran Peserta
                </div>
                <div
                  style={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                  }}
                >
                  {proker.target_audience || "Seluruh Mahasiswa FTI"}
                </div>
              </div>
            </div>

            <div
              style={{
                background: "var(--vk-surface)",
                border: "1px solid var(--vk-border)",
                borderRadius: "12px",
                padding: "1.5rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1.0625rem",
                  fontWeight: 600,
                  color: "var(--vk-navy)",
                  marginBottom: "0.85rem",
                }}
              >
                Latar Belakang &amp; Gambaran Acara
              </h3>
              <p
                style={{
                  color: "var(--vk-body-text)",
                  fontSize: "0.9375rem",
                  lineHeight: 1.7,
                  margin: 0,
                  fontWeight: 400,
                }}
              >
                {proker.activity_format || proker.deskripsi}
              </p>
            </div>

            <div
              style={{
                background: "var(--vk-surface)",
                border: "1px solid var(--vk-border)",
                borderRadius: "12px",
                padding: "1.5rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1.0625rem",
                  fontWeight: 600,
                  color: "var(--vk-navy)",
                  marginBottom: "0.85rem",
                }}
              >
                Tujuan Utama Program Kerja
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {objectives.map((obj, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--vk-soft-blue)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flexShrink: 0, marginTop: "3px" }}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span
                      style={{
                        fontSize: "0.9375rem",
                        color: "var(--vk-body-text)",
                        lineHeight: 1.65,
                      }}
                    >
                      {obj}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              background: "var(--vk-surface)",
              border: "1px solid var(--vk-border)",
              borderRadius: "12px",
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1.25rem",
              height: "fit-content",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--vk-primary-dark)",
                  marginBottom: "0.4rem",
                }}
              >
                PENYELENGGARA
              </div>
              <div
                style={{
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  color: "var(--vk-navy)",
                  marginBottom: "0.4rem",
                }}
              >
                {proker.dinas_nama}
              </div>
              {proker.dinas_slug && (
                <Link
                  href={`/dinas/${proker.dinas_slug}`}
                  onClick={onClose}
                  style={{
                    color: "var(--vk-primary-dark)",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                  }}
                >
                  Lihat Profil Dinas &rarr;
                </Link>
              )}
            </div>

            <div style={{ height: "1px", background: "var(--vk-border)" }} />

            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--vk-primary-dark)",
                  marginBottom: "0.75rem",
                }}
              >
                KATA KUNCI / TAGS
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      background: "var(--vk-primary-light)",
                      color: "var(--vk-primary-dark)",
                      border: "1px solid var(--vk-border)",
                      padding: "0.35rem 0.75rem",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ height: "1px", background: "var(--vk-border)" }} />

            <button
              type="button"
              onClick={onClose}
              className="btn btn-primary"
              style={{ width: "100%" }}
            >
              Eksplorasi Program Kerja Lainnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
