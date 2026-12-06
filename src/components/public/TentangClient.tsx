"use client";

import React, { useState } from "react";
import Link from "next/link";
import type {
  PublicDinas,
  PublicFilosofi,
  PublicKabinet,
  PublicOrganisasi,
  PublicStaff,
} from "@/lib/seed/vismayakriya-fallback";
import { MemberModal } from "./MemberModal";

export function TentangClient({
  kabinet,
  filosofi,
  staff,
  dinas,
  organisasi,
}: {
  kabinet: PublicKabinet;
  filosofi: PublicFilosofi[];
  staff: PublicStaff[];
  dinas: PublicDinas[];
  organisasi: PublicOrganisasi[];
}) {
  const [selectedMember, setSelectedMember] = useState<PublicStaff | null>(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [ormawaFilter, setOrmawaFilter] = useState<"all" | "Himpunan" | "UKM">("all");

  const kabinetInti = staff.filter((s) => s.is_kabinet_inti);
  const findCore = (group: string, fallbackRegex: RegExp, fallbackIdx: number) =>
    kabinetInti.find((s) => s.core_group === group) ??
    kabinetInti.find((s) => fallbackRegex.test(s.jabatan)) ??
    kabinetInti[fallbackIdx];

  const governor = findCore("gubernur", /^gubernur/i, 0);
  const viceGovernor = findCore("wakil", /wakil/i, 1);
  const secretariat = findCore("sekretariat", /sekretaris/i, 2);
  const finance = findCore("keuangan", /bendahara/i, 3);

  const dinasCount = dinas.filter((d) => d.jenis === "Dinas").length;
  const biroCount = dinas.filter((d) => d.jenis === "Biro").length;

  const himpunanCount = organisasi.filter((o) => o.tipe === "Himpunan").length;
  const ukmCount = organisasi.filter((o) => o.tipe === "UKM").length;
  const filteredOrmawa = organisasi.filter(
    (o) => ormawaFilter === "all" || o.tipe === ormawaFilter
  );

  const openMember = (m?: PublicStaff) => {
    if (!m) return;
    setSelectedMember(m);
    setMemberModalOpen(true);
  };

  return (
    <div className="about-page">
      {/* Sub-Hero Banner */}
      <section className="section subhero-banner">
        <div className="container text-center" style={{ textAlign: "center" }}>
          <div className="section-tag">Mengenal Lebih Dekat</div>
          <h1
            className="section-title"
            style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", color: "var(--vk-navy)" }}
          >
            Tentang {kabinet.nama}
          </h1>
          <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
            Merajut potensi mahasiswa, menghidupkan percikan inspirasi, dan menakhodai transformasi Fakultas Teknologi Informasi Universitas Andalas.
          </p>
          <div className="section-divider" />
        </div>
      </section>

      {/* PROFIL & FILOSOFI LOGO */}
      <section className="section section-dark-alt" style={{ background: "var(--vk-surface-alt)" }}>
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "3rem",
              alignItems: "center",
            }}
          >
            {/* Logo Visual Showcase */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  width: "260px",
                  height: "260px",
                  borderRadius: "12px",
                  background: "var(--vk-card)",
                  border: "1px solid var(--vk-border)",
                  padding: "2rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "var(--shadow-sm)",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {kabinet.logo_url && (
                  <img
                    src={kabinet.logo_url}
                    alt={`Logo Resmi ${kabinet.nama}`}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                )}
              </div>
              <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
                <span
                  className="badge badge-status-ongoing"
                  style={{ fontSize: "0.85rem", padding: "0.4rem 1rem" }}
                >
                  Logo Resmi {kabinet.nama}
                </span>
              </div>
            </div>

            {/* Narasi Filosofi */}
            <div>
              <div className="section-tag" style={{ marginBottom: "0.75rem" }}>
                Identitas &amp; Landasan Filosofis
              </div>
              <h2
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 700,
                  color: "var(--vk-navy)",
                  marginBottom: "1rem",
                  lineHeight: 1.25,
                }}
              >
                Filosofi {kabinet.nama.replace(/^Kabinet\s+/i, "")}
              </h2>
              <p
                style={{
                  color: "var(--vk-body-text)",
                  fontSize: "1rem",
                  lineHeight: 1.7,
                  marginBottom: "1.5rem",
                  fontWeight: 400,
                }}
              >
                {kabinet.filosofi_nama || kabinet.deskripsi}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                {filosofi.map((sym) => (
                  <div
                    key={sym.id}
                    style={{
                      padding: "1rem 1.25rem",
                      background: "var(--vk-card)",
                      borderLeft: "3px solid var(--vk-soft-blue)",
                      borderRadius: "12px",
                      borderTop: "1px solid var(--vk-border)",
                      borderRight: "1px solid var(--vk-border)",
                      borderBottom: "1px solid var(--vk-border)",
                      boxShadow: "var(--shadow-sm)",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--vk-navy)",
                        fontSize: "0.95rem",
                        marginBottom: "0.25rem",
                      }}
                    >
                      {sym.judul}
                    </div>
                    <div
                      style={{
                        fontSize: "0.88rem",
                        color: "var(--vk-body-text)",
                        lineHeight: 1.6,
                        fontWeight: 400,
                      }}
                    >
                      {sym.isi}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISI KABINET */}
      <section className="section section-dark" style={{ background: "var(--vk-surface)" }}>
        <div className="container">
          <div
            style={{
              maxWidth: "920px",
              margin: "0 auto",
              textAlign: "center",
              background: "var(--vk-card)",
              border: "1px solid var(--vk-border)",
              borderTop: "3px solid var(--vk-sand)",
              borderRadius: "12px",
              padding: "3rem 2.25rem",
              boxShadow: "var(--shadow-sm)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div className="section-tag" style={{ marginBottom: "1rem" }}>
              Visi Besar
            </div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: 700,
                color: "var(--vk-navy)",
                marginBottom: "1.25rem",
              }}
            >
              VISI KABINET
            </h2>
            <blockquote
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(1.1rem, 2.2vw, 1.375rem)",
                color: "var(--vk-primary-dark)",
                lineHeight: 1.65,
                fontWeight: 600,
                position: "relative",
                margin: 0,
              }}
            >
              &ldquo;{kabinet.visi}&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      {/* PILAR MISI DALAM TIMELINE BERURUTAN */}
      <section className="section section-dark-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Rencana Strategis</div>
            <h2 className="section-title">
              {kabinet.misi.length} Pilar Misi {kabinet.nama.replace(/^Kabinet\s+/i, "")}
            </h2>
            <p className="section-subtitle">
              Langkah nyata dan terukur dalam merealisasikan marwah pergerakan, advokasi, dan kemajuan ekosistem mahasiswa FTI.
            </p>
            <div className="section-divider" />
          </div>

          <div className="mission-timeline">
            {kabinet.misi.map((m, idx) => (
              <div key={idx} className="mission-item">
                <div className="mission-number-node">{idx + 1}</div>
                <div className="mission-card">
                  <h3 className="mission-title">{m.title}</h3>
                  <p className="mission-text">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STRUKTUR ORGANISASI KABINET INTERAKTIF */}
      <section className="section section-dark" id="struktur-organisasi">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Hierarki Kelembagaan</div>
            <h2 className="section-title">Struktur {kabinet.nama}</h2>
            <p className="section-subtitle">
              Bagan kepemimpinan terintegrasi: Klik pada Gubernur, Wagub, Sekda, Benda, atau Dinas untuk melihat detail biodata &amp; profil lengkap.
            </p>
            <div className="section-divider" />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1.75rem",
            }}
          >
            {/* Top: Governor & Vice Governor */}
            {(governor || viceGovernor) && (
              <div
                style={{
                  display: "flex",
                  gap: "1.5rem",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                {governor && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openMember(governor)}
                    onKeyDown={(e) => e.key === "Enter" && openMember(governor)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.25rem 1.75rem",
                      boxShadow: "var(--shadow-sm)",
                      minWidth: "280px",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        overflow: "hidden",
                        border: "2px solid var(--vk-soft-blue)",
                        flexShrink: 0,
                        background: "var(--vk-primary-light)",
                      }}
                    >
                      <img
                        src={governor.foto_url}
                        alt={governor.nama}
                        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                      />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--vk-primary-dark)",
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        Gubernur Mahasiswa
                      </div>
                      <div
                        style={{
                          fontSize: "1.0625rem",
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                        }}
                      >
                        {governor.nama}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--vk-body-text)",
                          marginTop: "2px",
                        }}
                      >
                        {governor.prodi || governor.jurusan} &bull; {governor.angkatan}
                      </div>
                    </div>
                  </div>
                )}

                {viceGovernor && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openMember(viceGovernor)}
                    onKeyDown={(e) => e.key === "Enter" && openMember(viceGovernor)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.25rem 1.75rem",
                      boxShadow: "var(--shadow-sm)",
                      minWidth: "280px",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        overflow: "hidden",
                        border: "2px solid var(--vk-soft-blue)",
                        flexShrink: 0,
                        background: "var(--vk-primary-light)",
                      }}
                    >
                      <img
                        src={viceGovernor.foto_url}
                        alt={viceGovernor.nama}
                        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                      />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--vk-primary-dark)",
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        Wakil Gubernur
                      </div>
                      <div
                        style={{
                          fontSize: "1.0625rem",
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                        }}
                      >
                        {viceGovernor.nama}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--vk-body-text)",
                          marginTop: "2px",
                        }}
                      >
                        {viceGovernor.prodi || viceGovernor.jurusan} &bull; {viceGovernor.angkatan}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Connector Line Down */}
            {(secretariat || finance) && (
              <>
                <div
                  style={{
                    width: "2px",
                    height: "28px",
                    background: "var(--vk-border-hover)",
                  }}
                />

                {/* Middle: Secretariat & Finance */}
                <div
                  style={{
                    display: "flex",
                    gap: "1.5rem",
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  {secretariat && (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openMember(secretariat)}
                      onKeyDown={(e) => e.key === "Enter" && openMember(secretariat)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        background: "var(--vk-card)",
                        border: "1px solid var(--vk-border)",
                        borderRadius: "12px",
                        padding: "1.25rem 1.75rem",
                        boxShadow: "var(--shadow-sm)",
                        minWidth: "280px",
                        cursor: "pointer",
                      }}
                    >
                      <div
                        style={{
                          width: "60px",
                          height: "60px",
                          borderRadius: "50%",
                          overflow: "hidden",
                          border: "2px solid var(--vk-soft-blue)",
                          flexShrink: 0,
                          background: "var(--vk-primary-light)",
                        }}
                      >
                        <img
                          src={secretariat.foto_url}
                          alt={secretariat.nama}
                          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                        />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--vk-primary-dark)",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                          }}
                        >
                          Sekretariat
                        </div>
                        <div
                          style={{
                            fontSize: "1.0625rem",
                            fontWeight: 600,
                            color: "var(--vk-navy)",
                          }}
                        >
                          {secretariat.nama}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--vk-body-text)",
                            marginTop: "2px",
                          }}
                        >
                          {secretariat.jabatan}
                        </div>
                      </div>
                    </div>
                  )}

                  {finance && (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openMember(finance)}
                      onKeyDown={(e) => e.key === "Enter" && openMember(finance)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        background: "var(--vk-card)",
                        border: "1px solid var(--vk-border)",
                        borderRadius: "12px",
                        padding: "1.25rem 1.75rem",
                        boxShadow: "var(--shadow-sm)",
                        minWidth: "280px",
                        cursor: "pointer",
                      }}
                    >
                      <div
                        style={{
                          width: "60px",
                          height: "60px",
                          borderRadius: "50%",
                          overflow: "hidden",
                          border: "2px solid var(--vk-soft-blue)",
                          flexShrink: 0,
                          background: "var(--vk-primary-light)",
                        }}
                      >
                        <img
                          src={finance.foto_url}
                          alt={finance.nama}
                          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                        />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--vk-primary-dark)",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                          }}
                        >
                          Keuangan
                        </div>
                        <div
                          style={{
                            fontSize: "1.0625rem",
                            fontWeight: 600,
                            color: "var(--vk-navy)",
                          }}
                        >
                          {finance.nama}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--vk-body-text)",
                            marginTop: "2px",
                          }}
                        >
                          {finance.jabatan}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Connector Line Down */}
            <div
              style={{
                width: "2px",
                height: "28px",
                background: "var(--vk-border-hover)",
              }}
            />

            {/* Grid: Dinas & Biro */}
            <div style={{ width: "100%", marginTop: "0.5rem" }}>
              <div
                style={{
                  textAlign: "center",
                  marginBottom: "1.5rem",
                  fontSize: "0.85rem",
                  color: "var(--vk-primary-dark)",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Jajaran Pelaksana: {dinasCount} Dinas &bull; {biroCount} Biro
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "1rem",
                }}
              >
                {dinas.map((d) => (
                  <Link
                    key={d.id}
                    href={`/dinas/${d.slug}`}
                    className="org-node-card hover-lift"
                    style={{
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.25rem 1rem",
                      textAlign: "center",
                      boxShadow: "var(--shadow-sm)",
                      display: "block",
                    }}
                  >
                    <div
                      style={{
                        width: "52px",
                        height: "52px",
                        margin: "0 auto 0.75rem",
                        borderRadius: "10px",
                        background: "var(--vk-surface)",
                        border: "1px solid var(--vk-border)",
                        padding: "6px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {d.ikon_url && (
                        <img
                          src={d.ikon_url}
                          alt={d.nama_singkat}
                          style={{ width: "100%", height: "100%", objectFit: "contain" }}
                        />
                      )}
                    </div>
                    <span
                      className="badge"
                      style={{
                        fontSize: "0.72rem",
                        background: "var(--vk-primary-light)",
                        color: "var(--vk-primary-dark)",
                        fontWeight: 600,
                        marginBottom: "0.35rem",
                        borderRadius: "6px",
                      }}
                    >
                      {d.jenis}
                    </span>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--vk-navy)",
                        fontSize: "0.95rem",
                      }}
                    >
                      {d.nama_singkat}
                    </div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--vk-body-text)",
                        marginTop: "0.25rem",
                      }}
                    >
                      {[d.ketua_nama, d.wakil_nama].filter(Boolean).join(" & ")}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEKSI INTERAKTIF: HIMPUNAN & UKM DI LINGKUNGAN FTI */}
      <section
        className="section section-dark-alt"
        id="ormawa-fti"
        style={{ background: "var(--vk-surface-alt)" }}
      >
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Keluarga Mahasiswa FTI</div>
            <h2 className="section-title" style={{ color: "var(--vk-navy)" }}>
              Himpunan &amp; UKM di FTI UNAND
            </h2>
            <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
              Sinergi {himpunanCount} Himpunan Mahasiswa Jurusan dan {ukmCount} Unit Kegiatan Mahasiswa. Klik pada kartu Himpunan atau UKM untuk melihat profil lengkap, naungan jurusan, visi, misi, dan sosial media.
            </p>
            <div className="section-divider" />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "0.65rem",
              marginBottom: "2.5rem",
              flexWrap: "wrap",
            }}
          >
            <button
              className={`pill-btn ${ormawaFilter === "all" ? "active" : ""}`}
              type="button"
              onClick={() => setOrmawaFilter("all")}
            >
              Semua Lembaga ({organisasi.length})
            </button>
            <button
              className={`pill-btn ${ormawaFilter === "Himpunan" ? "active" : ""}`}
              type="button"
              onClick={() => setOrmawaFilter("Himpunan")}
            >
              {himpunanCount} Himpunan Mahasiswa
            </button>
            <button
              className={`pill-btn ${ormawaFilter === "UKM" ? "active" : ""}`}
              type="button"
              onClick={() => setOrmawaFilter("UKM")}
            >
              {ukmCount} UKM FTI
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {filteredOrmawa.map((o) => (
              <Link
                key={o.id}
                href={`/ormawa/${o.slug}`}
                style={{
                  background: "var(--vk-card)",
                  border: "1px solid var(--vk-border)",
                  borderRadius: "12px",
                  padding: "1.75rem 1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  boxShadow: "var(--shadow-sm)",
                }}
                className="ormawa-interactive-card hover-lift"
              >
                <div
                  style={{
                    width: "72px",
                    height: "72px",
                    borderRadius: "10px",
                    background: "var(--vk-surface)",
                    border: "1px solid var(--vk-border)",
                    padding: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1rem",
                  }}
                >
                  {o.logo_url && (
                    <img
                      src={o.logo_url}
                      alt={o.nama}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  )}
                </div>
                <span
                  className="badge"
                  style={{
                    fontSize: "0.72rem",
                    background: "var(--vk-primary-light)",
                    color: "var(--vk-primary-dark)",
                    fontWeight: 600,
                    marginBottom: "0.5rem",
                    padding: "0.25rem 0.7rem",
                    borderRadius: "6px",
                  }}
                >
                  {o.tipe}
                </span>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                    marginBottom: "0.35rem",
                  }}
                >
                  {o.nama}
                </h3>
                <div
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--vk-primary-dark)",
                    fontWeight: 600,
                    marginBottom: "0.85rem",
                    lineHeight: 1.4,
                  }}
                >
                  {o.departemen}
                </div>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--vk-body-text)",
                    fontWeight: 400,
                    lineHeight: 1.65,
                    marginBottom: "1.25rem",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {o.deskripsi}
                </p>
                <div style={{ marginTop: "auto", width: "100%" }}>
                  <span className="btn btn-primary btn-sm" style={{ width: "100%" }}>
                    <span>Lihat Profil &amp; Visi Misi</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <MemberModal
        member={selectedMember}
        isOpen={memberModalOpen}
        onClose={() => {
          setMemberModalOpen(false);
          setSelectedMember(null);
        }}
      />
    </div>
  );
}
