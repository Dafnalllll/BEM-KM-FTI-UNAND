"use client";

import React, { useState } from "react";
import Link from "next/link";
import type {
  PublicDinas,
  PublicDinasPhoto,
  PublicKabinet,
  PublicProgram,
  PublicStaff,
} from "@/lib/seed/vismayakriya-fallback";
import { GalleryLightbox, type LightboxItem } from "./GalleryLightbox";
import { MemberModal } from "./MemberModal";
import { ProgramModal } from "./ProgramModal";

const GALLERY_OBJECT_POSITION: Record<string, string> = {
  audkes: "center 58%",
  adkesma: "center 46%",
  kso: "center 60%",
  eksternal: "center 48%",
  internal: "center 55%",
  kastrat: "center 42%",
  medinkraf: "center 66%",
  psdm: "center 68%",
  ristek: "center 58%",
  sosmasling: "center 48%",
};

export function DinasDetailClient({
  kabinet,
  unit,
  photos,
  staff,
  programs,
}: {
  kabinet: PublicKabinet;
  unit: PublicDinas;
  photos: PublicDinasPhoto[];
  staff: PublicStaff[];
  programs: PublicProgram[];
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<PublicStaff | null>(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [selectedProker, setSelectedProker] = useState<PublicProgram | null>(null);
  const [prokerModalOpen, setProkerModalOpen] = useState(false);

  const slides: LightboxItem[] =
    photos.length > 0
      ? photos.map((p) => ({
          image: p.image_url,
          title: p.caption || `Foto Press Release ${unit.nama_singkat}`,
          date: p.periode_label || unit.cover_periode || "Periode 2026",
          category: `${unit.jenis} ${unit.nama_singkat}`,
          description: unit.nama,
        }))
      : unit.banner_url
      ? [
          {
            image: unit.banner_url,
            title:
              unit.cover_caption ||
              `Foto Press Release Bersama Pengurus & Staf ${unit.nama_singkat}`,
            date: unit.cover_periode || "Periode 2026",
            category: `${unit.jenis} ${unit.nama_singkat}`,
            description: unit.nama,
          },
        ]
      : [];

  const leaders = staff.filter(
    (s) =>
      s.role_level === "pimpinan" ||
      /kepala|sekretaris|wakil/i.test(s.jabatan)
  );
  const members = staff.filter(
    (s) => !leaders.some((l) => l.id === s.id)
  );

  const handleOpenMember = (m: PublicStaff) => {
    setSelectedMember(m);
    setMemberModalOpen(true);
  };

  const handleOpenProker = (p: PublicProgram) => {
    setSelectedProker(p);
    setProkerModalOpen(true);
  };

  return (
    <>
      <div
        className="department-full-view"
        style={{
          width: "100%",
          minHeight: "100vh",
          background: "var(--vk-surface)",
          color: "var(--vk-navy)",
          paddingTop: "6.5rem",
          paddingBottom: "4rem",
        }}
      >
        <div
          className="container"
          style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 1.5rem" }}
        >
          {/* Top Back Navigation Link */}
          <div style={{ marginBottom: "1.5rem" }}>
            <Link
              href="/dinas"
              style={{
                color: "var(--vk-primary-dark)",
                fontWeight: 600,
                fontSize: "0.95rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span>&larr;</span> Kembali ke Katalog Dinas &amp; Biro
            </Link>
          </div>

          {/* Department Header Identity */}
          <div
            style={{
              background: "var(--vk-card)",
              border: "1px solid var(--vk-border)",
              borderRadius: "12px",
              padding: "1.75rem 2rem",
              marginBottom: "1.75rem",
              boxShadow: "var(--shadow-sm)",
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "10px",
                background: "var(--vk-surface)",
                border: "1px solid var(--vk-border)",
                padding: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {unit.ikon_url && (
                <img
                  src={unit.ikon_url}
                  alt={unit.nama}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              )}
            </div>

            <div style={{ flexGrow: 1 }}>
              <span
                style={{
                  display: "inline-block",
                  background: "var(--vk-primary-light)",
                  color: "var(--vk-primary-dark)",
                  border: "1px solid var(--vk-border)",
                  borderRadius: "6px",
                  padding: "0.25rem 0.75rem",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                }}
              >
                {unit.jenis} &bull; {kabinet.nama}
              </span>
              <h1
                style={{
                  fontSize: "clamp(1.65rem, 3.2vw, 2.25rem)",
                  fontWeight: 700,
                  color: "var(--vk-navy)",
                  lineHeight: 1.25,
                  margin: 0,
                }}
              >
                {unit.jenis} {unit.nama}
              </h1>
            </div>
          </div>

          {/* 1. GALERI FOTO PENGURUS & KEGIATAN (FULL-WIDTH COVER WITH CLICK TO LIGHTBOX) */}
          {slides.length > 0 && (
            <div style={{ marginBottom: "2rem", position: "relative" }}>
              <div
                onClick={() => setLightboxOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setLightboxOpen(true);
                }}
                title="Klik untuk melihat foto penuh"
                style={{
                  width: "100%",
                  height: "500px",
                  borderRadius: "12px",
                  overflow: "hidden",
                  border: "1px solid var(--vk-border)",
                  boxShadow: "var(--shadow-md)",
                  background: "var(--vk-navy)",
                  position: "relative",
                  userSelect: "none",
                  cursor: "pointer",
                }}
              >
                <img
                  src={slides[currentSlide]?.image}
                  alt={slides[currentSlide]?.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition:
                      GALLERY_OBJECT_POSITION[unit.slug.toLowerCase()] || "center",
                    display: "block",
                  }}
                />

                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(31,51,71,0) 60%, rgba(31,51,71,0.85) 100%)",
                    pointerEvents: "none",
                  }}
                />

                {/* Top-right "Lihat Foto Penuh" */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  style={{
                    position: "absolute",
                    top: "1rem",
                    right: "1rem",
                    background: "rgba(31, 51, 71, 0.78)",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    borderRadius: "8px",
                    padding: "0.4rem 0.75rem",
                    color: "#ffffff",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    cursor: "pointer",
                    zIndex: 10,
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="15 3 21 3 21 9" />
                    <polyline points="9 21 3 21 3 15" />
                    <line x1="21" y1="3" x2="14" y2="10" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </svg>
                  <span>Lihat Foto Penuh</span>
                </button>

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide(
                          (prev) => (prev - 1 + slides.length) % slides.length
                        );
                      }}
                      aria-label="Foto sebelumnya"
                      style={{
                        position: "absolute",
                        left: "1rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: "rgba(31, 51, 71, 0.75)",
                        color: "#ffffff",
                        border: "1px solid rgba(255,255,255,0.25)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 10,
                      }}
                    >
                      &lsaquo;
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide((prev) => (prev + 1) % slides.length);
                      }}
                      aria-label="Foto berikutnya"
                      style={{
                        position: "absolute",
                        right: "1rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: "rgba(31, 51, 71, 0.75)",
                        color: "#ffffff",
                        border: "1px solid rgba(255,255,255,0.25)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 10,
                      }}
                    >
                      &rsaquo;
                    </button>
                  </>
                )}

                {/* Bottom-left Caption Chip */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "1.5rem",
                    left: "1.5rem",
                    right: "1.5rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: "1rem",
                    zIndex: 5,
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: "inline-block",
                        background: "var(--vk-primary-light)",
                        color: "var(--vk-primary-dark)",
                        border: "1px solid var(--vk-border)",
                        borderRadius: "6px",
                        padding: "0.2rem 0.65rem",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        marginBottom: "0.4rem",
                      }}
                    >
                      {slides[currentSlide]?.date}
                    </span>
                    <h4
                      style={{
                        fontSize: "1.125rem",
                        fontWeight: 600,
                        color: "#ffffff",
                        margin: 0,
                      }}
                    >
                      {slides[currentSlide]?.title}
                    </h4>
                  </div>

                  {slides.length > 1 && (
                    <span
                      style={{
                        background: "rgba(31, 51, 71, 0.82)",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        borderRadius: "6px",
                        padding: "0.25rem 0.75rem",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "#ffffff",
                        flexShrink: 0,
                      }}
                    >
                      {currentSlide + 1} / {slides.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {/* 2. DESKRIPSI & PERAN CARD */}
            <div
              style={{
                background: "var(--vk-card)",
                border: "1px solid var(--vk-border)",
                borderRadius: "12px",
                padding: "1.75rem",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <h3
                style={{
                  fontSize: "1.125rem",
                  fontWeight: 600,
                  color: "var(--vk-navy)",
                  marginBottom: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--vk-soft-blue)"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                Deskripsi &amp; Peran
              </h3>

              <p
                style={{
                  color: "var(--vk-body-text)",
                  fontSize: "0.95rem",
                  lineHeight: 1.75,
                  marginBottom: "1.5rem",
                  fontWeight: 400,
                }}
              >
                {unit.deskripsi || unit.subjudul}
              </p>

              {(unit.visi || unit.misi.length > 0) && (
                <div
                  style={{
                    background: "var(--vk-surface)",
                    border: "1px solid var(--vk-border)",
                    borderRadius: "12px",
                    padding: "1.5rem",
                  }}
                >
                  {unit.visi && (
                    <div style={{ marginBottom: "1.5rem" }}>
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
                        VISI DEPARTEMEN
                      </div>
                      <div
                        style={{
                          fontSize: "1.05rem",
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                          lineHeight: 1.6,
                        }}
                      >
                        &ldquo;{unit.visi}&rdquo;
                      </div>
                    </div>
                  )}

                  {unit.misi.length > 0 && (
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
                        MISI UTAMA
                      </div>
                      {unit.misi.map((m, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            gap: "0.85rem",
                            alignItems: "flex-start",
                            marginBottom: "0.75rem",
                          }}
                        >
                          <div
                            style={{
                              width: "24px",
                              height: "24px",
                              borderRadius: "6px",
                              background: "var(--vk-soft-blue)",
                              color: "#ffffff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              flexShrink: 0,
                              marginTop: "2px",
                            }}
                          >
                            {idx + 1}
                          </div>
                          <div
                            style={{
                              fontSize: "0.9375rem",
                              color: "var(--vk-body-text)",
                              lineHeight: 1.65,
                              fontWeight: 400,
                            }}
                          >
                            {m}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. JAJARAN PIMPINAN GRID */}
            {leaders.length > 0 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                    marginBottom: "1.25rem",
                  }}
                >
                  Jajaran Pimpinan
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                    gap: "1.25rem",
                  }}
                >
                  {leaders.map((l) => (
                    <div
                      key={l.id}
                      onClick={() => handleOpenMember(l)}
                      style={{
                        background: "var(--vk-card)",
                        border: "1px solid var(--vk-border)",
                        borderRadius: "12px",
                        padding: "1.35rem 1rem",
                        textAlign: "center",
                        cursor: "pointer",
                        boxShadow: "var(--shadow-sm)",
                      }}
                    >
                      <div
                        style={{
                          width: "84px",
                          height: "84px",
                          borderRadius: "50%",
                          overflow: "hidden",
                          border: "2px solid var(--vk-soft-blue)",
                          margin: "0 auto 0.85rem",
                          background: "var(--vk-surface)",
                        }}
                      >
                        {l.foto_url && (
                          <img
                            src={l.foto_url}
                            alt={l.nama}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              objectPosition: "top",
                            }}
                          />
                        )}
                      </div>
                      <div
                        style={{
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                          fontSize: "0.95rem",
                          marginBottom: "0.25rem",
                        }}
                      >
                        {l.nama}
                      </div>
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--vk-primary-dark)",
                          fontWeight: 600,
                          marginBottom: "0.75rem",
                        }}
                      >
                        {l.jabatan}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenMember(l);
                        }}
                        style={{
                          background: "var(--vk-primary-light)",
                          color: "var(--vk-primary-dark)",
                          border: "1px solid var(--vk-border)",
                          borderRadius: "8px",
                          padding: "0.3rem 0.85rem",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Detail
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. FUNGSIONARIS & STAF GRID */}
            {members.length > 0 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                    marginBottom: "1.25rem",
                  }}
                >
                  Fungsionaris &amp; Staf
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  {members.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => handleOpenMember(s)}
                      style={{
                        background: "var(--vk-card)",
                        border: "1px solid var(--vk-border)",
                        borderRadius: "12px",
                        padding: "1.15rem 0.75rem",
                        textAlign: "center",
                        cursor: "pointer",
                        boxShadow: "var(--shadow-sm)",
                      }}
                    >
                      <div
                        style={{
                          width: "70px",
                          height: "70px",
                          borderRadius: "50%",
                          overflow: "hidden",
                          border: "2px solid var(--vk-soft-blue)",
                          margin: "0 auto 0.75rem",
                          background: "var(--vk-surface)",
                        }}
                      >
                        {s.foto_url && (
                          <img
                            src={s.foto_url}
                            alt={s.nama}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              objectPosition: "top",
                            }}
                          />
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                          marginBottom: "0.2rem",
                        }}
                      >
                        {s.nama}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--vk-primary-dark)",
                          fontWeight: 600,
                          marginBottom: "0.6rem",
                        }}
                      >
                        {s.jabatan || `Staf ${unit.nama_singkat}`}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenMember(s);
                        }}
                        style={{
                          background: "var(--vk-primary-light)",
                          color: "var(--vk-primary-dark)",
                          border: "1px solid var(--vk-border)",
                          borderRadius: "8px",
                          padding: "0.25rem 0.75rem",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Detail
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. PROGRAM KERJA YANG DIKELOLA GRID */}
            <div>
              <h3
                style={{
                  fontSize: "1.125rem",
                  fontWeight: 600,
                  color: "var(--vk-navy)",
                  marginBottom: "1.25rem",
                }}
              >
                Program Kerja yang Dikelola ({programs.length} Proker)
              </h3>
              {programs.length === 0 ? (
                <p style={{ fontSize: "0.9rem", color: "var(--vk-body-text)" }}>
                  Belum ada program kerja yang tercatat untuk unit ini.
                </p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  {programs.map((prog) => (
                    <div
                      key={prog.id}
                      onClick={() => handleOpenProker(prog)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.85rem",
                        padding: "1rem 1.25rem",
                        borderRadius: "12px",
                        background: "var(--vk-card)",
                        border: "1px solid var(--vk-border)",
                        cursor: "pointer",
                        boxShadow: "var(--shadow-sm)",
                      }}
                    >
                      <div
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background: "var(--vk-soft-blue)",
                          flexShrink: 0,
                        }}
                      />
                      <div
                        style={{
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                          fontSize: "0.92rem",
                          flexGrow: 1,
                        }}
                      >
                        {prog.nama}
                      </div>
                      <span
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--vk-primary-dark)",
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        Detail &rarr;
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <MemberModal
        member={selectedMember}
        isOpen={memberModalOpen}
        onClose={() => {
          setMemberModalOpen(false);
          setSelectedMember(null);
        }}
      />

      <ProgramModal
        proker={selectedProker}
        isOpen={prokerModalOpen}
        onClose={() => {
          setProkerModalOpen(false);
          setSelectedProker(null);
        }}
      />

      <GalleryLightbox
        items={slides}
        currentIndex={currentSlide}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={(idx) => setCurrentSlide(idx)}
      />
    </>
  );
}
