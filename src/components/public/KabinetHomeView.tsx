"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import type { KabinetBundle } from "@/lib/queries/public";
import type { PublicProgram } from "@/lib/seed/vismayakriya-fallback";
import { ProgramModal } from "./ProgramModal";

const CORE_VALUES = [
  {
    key: "inspirasi",
    title: "Inspiratif",
    desc: "Menjadi pemantik semangat berkarya, menebar nilai positif, dan menggerakkan perubahan nyata di kampus.",
  },
  {
    key: "kolaborasi",
    title: "Sinergis",
    desc: "Merajut potensi seluruh civitas akademika, ormawa, dan mitra eksternal dalam satu ikatan harmoni.",
  },
  {
    key: "inovasi",
    title: "Inovatif",
    desc: "Berani keluar dari zona nyaman, memanfaatkan teknologi mutakhir untuk efisiensi dan terobosan ke depan.",
  },
  {
    key: "integritas",
    title: "Progresif",
    desc: "Bergerak maju secara konsisten, berlandaskan integritas moral, transparansi, dan empati sosial.",
  },
];

const ORMAWA_FALLBACK = [
  { slug: "hmif", name: "HMIF", title: "Himpunan Mahasiswa Informatika", logo: "/vismayakriya/himpunan/hmif.webp" },
  { slug: "hmsi", name: "HMSI", title: "Himpunan Mahasiswa Sistem Informasi", logo: "/vismayakriya/himpunan/hmsi.webp" },
  { slug: "himatekom", name: "HIMATEKOM", title: "Himpunan Mahasiswa Teknik Komputer", logo: "/vismayakriya/himpunan/himatekom.webp" },
  { slug: "dpm", name: "DPM FTI", title: "Dewan Perwakilan Mahasiswa FTI", logo: "/vismayakriya/ukm/dpm.webp" },
  { slug: "fsi", name: "FSI FTI", title: "Forum Studi Islam FTI", logo: "/vismayakriya/ukm/fsi.webp" },
  { slug: "tectona", name: "TECTONA", title: "Tectona FTI", logo: "/vismayakriya/ukm/tectona.webp" },
];

export function KabinetHomeView({
  bundle,
  basePath = "",
}: {
  bundle: KabinetBundle;
  basePath?: string;
}) {
  const { kabinet, theme, staff, programs, organisasi } = bundle;
  const [selectedProker, setSelectedProker] = useState<PublicProgram | null>(null);
  const [prokerModalOpen, setProkerModalOpen] = useState(false);

  const kabinetInti = staff.filter((s) => s.is_kabinet_inti);
  const governor = kabinetInti[0];
  const viceGovernor = kabinetInti[1];
  const featuredPrograms = programs.filter((p) => p.is_featured).slice(0, 4);
  const previewPrograms =
    featuredPrograms.length > 0 ? featuredPrograms : programs.slice(0, 4);
  const isVismayakriya = kabinet.slug === "vismayakriya";
  const heroSubtitle = isVismayakriya
    ? "BEM KM FTI hadir sebagai episentrum kolaborasi, ruang bertukar aspirasi, pemantik inovasi teknologi, dan dedikasi kontribusi nyata bagi sivitas akademika Fakultas Teknologi Informasi Universitas Andalas."
    : kabinet.deskripsi;
  const ormawaList =
    organisasi.length > 0
      ? organisasi.map((o) => ({
          slug: o.slug,
          name: o.nama.replace(/\s+UNAND$/i, ""),
          title: o.nama_lengkap || o.nama,
          logo: o.logo_url,
        }))
      : ORMAWA_FALLBACK;

  const enabledSections = [...(theme.sections_config ?? [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const overlayOpacity = theme.overlay_opacity ?? 0.55;
  const shortCabinetTitle = kabinet.nama.replace(/^Kabinet\s+/i, "").toUpperCase();

  return (
    <div className="homepage">
      {/* HERO SECTION */}
      <section
        className="hero-section"
        id="hero"
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: "var(--vk-navy)",
        }}
      >
        {kabinet.hero_image_url && (
          <img
            src={kabinet.hero_image_url}
            alt={kabinet.nama}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 55%",
              filter: "saturate(0.95)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, rgba(31, 51, 71, ${Math.max(
              0.25,
              overlayOpacity - 0.21
            )}) 0%, rgba(31, 51, 71, ${Math.min(0.88, overlayOpacity + 0.1)}) 100%)`,
          }}
        />

        <div
          className="container"
          style={{
            position: "relative",
            zIndex: 10,
            textAlign: "center",
            paddingTop: "6.5rem",
            paddingBottom: "4rem",
          }}
        >
          <div
            className="section-tag"
            style={{
              marginBottom: "1.25rem",
              background: "rgba(220, 232, 244, 0.22)",
              color: "#FFFFFF",
              border: "1px solid rgba(191, 214, 236, 0.5)",
            }}
          >
            <span>FTI &bull; Universitas Andalas</span>
          </div>

          <h1 className="hero-title" style={{ color: "#FFFFFF" }}>
            BEM KM FTI
            <br />
            <span className="hero-title-gradient">{shortCabinetTitle}</span>
          </h1>

          <div
            className="hero-cta-group"
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <a href="#quick-intro" className="btn btn-primary btn-lg" id="hero-explore-btn">
              <span>Jelajahi Kabinet</span>
            </a>
            <Link href={`${basePath}/tentang`} className="btn btn-secondary btn-lg">
              <span>Kenali Kami</span>
            </Link>
          </div>
        </div>
      </section>

      {/* CONFIGURED SECTIONS */}
      {enabledSections.map((sec) => {
        if (sec.key === "values") {
          return (
            <section key={sec.key} className="section section-dark-alt" id="quick-intro">
              <div className="container">
                <div className="section-header">
                  <div className="section-tag">Nilai Pokok &amp; Karakter</div>
                  <h2 className="section-title">{kabinet.nama}</h2>
                  <p className="section-subtitle">{heroSubtitle}</p>
                  <div className="section-divider" />
                </div>

                <div className="values-grid">
                  {CORE_VALUES.map((val) => (
                    <div key={val.key} className="value-card">
                      <div className="value-icon-box">
                        {val.key === "inspirasi" ? (
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        ) : val.key === "kolaborasi" ? (
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                          </svg>
                        ) : val.key === "inovasi" ? (
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
                            <rect x="9" y="9" width="6" height="6" />
                            <line x1="9" y1="1" x2="9" y2="4" />
                            <line x1="15" y1="1" x2="15" y2="4" />
                            <line x1="9" y1="20" x2="9" y2="23" />
                            <line x1="15" y1="20" x2="15" y2="23" />
                            <line x1="20" y1="9" x2="23" y2="9" />
                            <line x1="20" y1="14" x2="23" y2="14" />
                            <line x1="1" y1="9" x2="4" y2="9" />
                            <line x1="1" y1="14" x2="4" y2="14" />
                          </svg>
                        ) : (
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                          </svg>
                        )}
                      </div>
                      <h3 className="value-title">{val.title}</h3>
                      <p className="value-desc">{val.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "stats" || sec.key === "statistik") {
          return (
            <section
              key={sec.key}
              className="section section-dark"
              style={{ padding: "2rem 0" }}
            >
              <div className="container">
                <div className="stats-container" id="stats-counter-section">
                  {kabinet.stats.map((s, idx) => (
                    <div key={idx} className="stat-item">
                      <div className="stat-number-wrap">
                        <span className="stat-number">{s.number}</span>
                        <span className="stat-suffix">{s.suffix}</span>
                      </div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "leaders" || sec.key === "visi_misi") {
          return (
            <section
              key={sec.key}
              className="section section-dark-alt"
              style={{ background: "var(--vk-surface-alt)", padding: "5rem 0" }}
            >
              <div className="container">
                <div className="section-header" style={{ marginBottom: "3.5rem" }}>
                  <div className="section-tag">PIMPINAN EKSEKUTIF</div>
                  <h2 className="section-title">Kata Sambutan Pimpinan</h2>
                  <p className="section-subtitle">
                    Pesan dan komitmen pergerakan dari Gubernur dan Wakil Gubernur Mahasiswa BEM KM FTI UNAND Periode {isVismayakriya ? "2026" : kabinet.periode}.
                  </p>
                  <div className="section-divider" />
                </div>

                {governor && (
                  <div
                    className="leadership-editorial-item"
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      gap: "3.5rem",
                      alignItems: "center",
                      marginBottom: "4.5rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div className="editorial-text-content" style={{ flex: "1 1 500px" }}>
                      <h2
                        style={{
                          fontSize: "2.25rem",
                          fontWeight: 700,
                          color: "var(--vk-navy)",
                          margin: 0,
                          lineHeight: 1.2,
                        }}
                      >
                        {governor.nama}
                      </h2>
                      <div
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          color: "var(--vk-primary-dark)",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          marginTop: "0.5rem",
                        }}
                      >
                        {governor.jabatan} &bull; {governor.jurusan}
                      </div>
                      <div
                        style={{
                          width: "72px",
                          height: "3px",
                          background: "var(--vk-sand)",
                          borderRadius: "2px",
                          margin: "0.75rem 0 1.5rem",
                        }}
                      />
                      <p
                        style={{
                          fontSize: "1.05rem",
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                          marginBottom: "1rem",
                        }}
                      >
                        Assalamualaikum Warahmatullahi Wabarakatuh
                      </p>
                      <div
                        style={{
                          fontSize: "0.95rem",
                          fontWeight: 500,
                          color: "var(--vk-body-text)",
                          lineHeight: 1.7,
                          marginBottom: "1.5rem",
                          paddingLeft: "1rem",
                          borderLeft: "3px solid var(--vk-soft-blue)",
                        }}
                      >
                        &ldquo;Hidup Mahasiswa&rdquo;
                        <br />
                        &ldquo;Hidup Rakyat Indonesia&rdquo;
                        <br />
                        &ldquo;Hidup Perempuan Indonesia&rdquo;
                        <br />
                        &ldquo;Hidup FTI&rdquo;
                      </div>
                      <p style={{ fontSize: "1rem", color: "var(--vk-body-text)", lineHeight: 1.7, margin: 0 }}>
                        {isVismayakriya
                          ? "Sebagai organisasi mahasiswa di fakultas berbasis teknologi terdepan, kita dituntut untuk tidak hanya menjadi pengguna teknologi, tetapi juga pembawa solusi atas problematika masyarakat."
                          : kabinet.visi}
                      </p>
                    </div>
                    {governor.foto_url && (
                      <div className="editorial-photo-wrap" style={{ flex: "0 0 320px", textAlign: "center" }}>
                        <img
                          src={governor.foto_url}
                          alt={governor.nama}
                          style={{
                            maxHeight: "380px",
                            width: "auto",
                            margin: "0 auto",
                            objectFit: "contain",
                            filter: "drop-shadow(0 8px 18px rgba(31, 51, 71, 0.1))",
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {viceGovernor && (
                  <div
                    className="leadership-editorial-item"
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      gap: "3.5rem",
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <div className="editorial-text-content" style={{ flex: "1 1 500px" }}>
                      <h2
                        style={{
                          fontSize: "2.25rem",
                          fontWeight: 700,
                          color: "var(--vk-navy)",
                          margin: 0,
                          lineHeight: 1.2,
                        }}
                      >
                        {viceGovernor.nama}
                      </h2>
                      <div
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          color: "var(--vk-primary-dark)",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          marginTop: "0.5rem",
                        }}
                      >
                        {viceGovernor.jabatan} &bull; {viceGovernor.jurusan}
                      </div>
                      <div
                        style={{
                          width: "72px",
                          height: "3px",
                          background: "var(--vk-sand)",
                          borderRadius: "2px",
                          margin: "0.75rem 0 1.5rem",
                        }}
                      />
                      <p
                        style={{
                          fontSize: "1.05rem",
                          fontWeight: 600,
                          color: "var(--vk-navy)",
                          marginBottom: "1rem",
                        }}
                      >
                        Assalamualaikum Warahmatullahi Wabarakatuh
                      </p>
                      <div
                        style={{
                          fontSize: "0.95rem",
                          fontWeight: 500,
                          color: "var(--vk-body-text)",
                          lineHeight: 1.7,
                          marginBottom: "1.5rem",
                          paddingLeft: "1rem",
                          borderLeft: "3px solid var(--vk-soft-blue)",
                        }}
                      >
                        &ldquo;Hidup Mahasiswa&rdquo;
                        <br />
                        &ldquo;Hidup Rakyat Indonesia&rdquo;
                        <br />
                        &ldquo;Hidup Perempuan Indonesia&rdquo;
                        <br />
                        &ldquo;Hidup FTI&rdquo;
                      </div>
                      <p style={{ fontSize: "1rem", color: "var(--vk-body-text)", lineHeight: 1.7, margin: 0 }}>
                        {isVismayakriya
                          ? "Bersama Kabinet Vismayakriya, kami berkomitmen menjaga keterbukaan, memperkuat asas kekeluargaan, dan memastikan setiap suara mahasiswa FTI terdengar hingga tingkat rektorat."
                          : kabinet.misi[0]?.desc || kabinet.tagline}
                      </p>
                    </div>
                    {viceGovernor.foto_url && (
                      <div className="editorial-photo-wrap" style={{ flex: "0 0 320px", textAlign: "center" }}>
                        <img
                          src={viceGovernor.foto_url}
                          alt={viceGovernor.nama}
                          style={{
                            maxHeight: "380px",
                            width: "auto",
                            margin: "0 auto",
                            objectFit: "contain",
                            filter: "drop-shadow(0 8px 18px rgba(31, 51, 71, 0.1))",
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.key === "proker" || sec.key === "proker_preview") {
          return (
            <React.Fragment key={sec.key}>
              <section className="section section-dark">
              <div className="container">
                <div className="section-header">
                  <div className="section-tag">Aksi &amp; Kontribusi</div>
                  <h2 className="section-title">Program Kerja Unggulan</h2>
                  <p className="section-subtitle">
                    Inisiatif strategis yang dirancang untuk mengasah kapasitas intelektual, kepedulian sosial, dan kemandirian mahasiswa FTI.
                  </p>
                  <div className="section-divider" />
                </div>

                <div className="programs-grid">
                  {previewPrograms.map((p) => (
                    <div
                      key={p.id}
                      className="proker-card home-proker-card"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelectedProker(p);
                        setProkerModalOpen(true);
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
                              strokeLinecap="round"
                              strokeLinejoin="round"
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
                          <span
                            className={`badge ${
                              p.status === "Terlaksana"
                                ? "badge-status-completed"
                                : p.status === "Berjalan"
                                ? "badge-status-ongoing"
                                : "badge-status-upcoming"
                            }`}
                          >
                            {p.status}
                          </span>
                          {p.kategori && (
                            <span className="tag-dept">{p.kategori}</span>
                          )}
                        </div>
                      </div>
                      <div className="proker-body">
                        <span className="tag-dept proker-dept-badge">{p.dinas_nama}</span>
                        <h3 className="proker-title">{p.nama}</h3>
                        <p className="proker-desc">{p.deskripsi}</p>
                        <div className="proker-footer">
                          <span>{p.tanggal || "Jadwal menyusul"}</span>
                          <span
                            style={{
                              color: "var(--vk-primary-dark)",
                              fontWeight: 600,
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            Detail &rarr;
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ textAlign: "center", marginTop: "3rem" }}>
                  <Link href={`${basePath}/program-kerja`} className="btn btn-secondary btn-lg">
                    <span>
                      Lihat Seluruh {programs.length > 0 ? `${programs.length}+` : "40+"} Program Kerja
                    </span>
                  </Link>
                </div>
              </div>
            </section>

            {/* LATEST NEWS & INFORMASI TERKINI */}
            <section
              key={`${sec.key}-news`}
              className="section section-dark-alt"
              style={{ background: "var(--vk-surface-alt)" }}
            >
              <div className="container">
                <div className="section-header">
                  <div className="section-tag">Warta Kampus</div>
                  <h2 className="section-title">Informasi Terkini</h2>
                  <p className="section-subtitle">
                    Rilis pers, kabar pergerakan mahasiswa, dan pengumuman terbaru seputar Fakultas Teknologi Informasi.
                  </p>
                  <div className="section-divider" />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                    gap: "1.5rem",
                  }}
                >
                  {[
                    { id: "news-1", href: "/layanan/kalender" },
                    { id: "news-2", href: "/program-kerja" },
                    { id: "news-3", href: "/galeri" },
                  ].map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="card card-dark home-news-card"
                      style={{ cursor: "pointer", display: "flex", flexDirection: "column" }}
                    >
                      <div
                        style={{
                          position: "relative",
                          width: "100%",
                          height: "210px",
                          overflow: "hidden",
                          background: "var(--vk-surface-alt)",
                        }}
                      >
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem",
                            background: "var(--vk-primary-light)",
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
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                          <span style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                            Informasi Segera Hadir
                          </span>
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "1.5rem",
                          display: "flex",
                          flexDirection: "column",
                          flexGrow: 1,
                        }}
                      >
                        <h3
                          style={{
                            fontSize: "1.125rem",
                            fontWeight: 600,
                            color: "var(--vk-navy)",
                            marginBottom: "0.65rem",
                            lineHeight: 1.4,
                          }}
                        >
                          Informasi Terkini
                        </h3>
                        <p
                          style={{
                            fontSize: "0.875rem",
                            color: "var(--vk-body-text)",
                            lineHeight: 1.65,
                            marginBottom: "1.25rem",
                            flexGrow: 1,
                            fontWeight: 400,
                          }}
                        />
                        <div
                          style={{
                            color: "var(--vk-primary-dark)",
                            fontWeight: 600,
                            fontSize: "0.875rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          Baca Selengkapnya &rarr;
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          </React.Fragment>
          );
        }

        if (sec.key === "galeri" || sec.key === "galeri_preview") {
          return null;
        }

        if (sec.key === "aspirasi" || sec.key === "layanan_cta") {
          return (
            <section
              key={sec.key}
              className="section section-dark"
              style={{ background: "var(--vk-surface)" }}
            >
              <div className="container">
                <div
                  style={{
                    background: "var(--vk-card)",
                    border: "1px solid var(--vk-border)",
                    borderLeft: "4px solid var(--vk-sand)",
                    borderRadius: "12px",
                    padding: "2.75rem 2.25rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "2rem",
                    flexWrap: "wrap",
                    boxShadow: "0 2px 8px rgba(31, 51, 71, 0.04)",
                  }}
                >
                  <div style={{ maxWidth: "600px" }}>
                    <span className="badge badge-status-ongoing" style={{ marginBottom: "0.75rem" }}>
                      Ruang Aspirasi Mahasiswa
                    </span>
                    <h2
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: 600,
                        color: "var(--vk-navy)",
                        lineHeight: 1.25,
                        marginBottom: "0.75rem",
                      }}
                    >
                      Punya Aspirasi atau Keluhan Perkuliahan?
                    </h2>
                    <p
                      style={{
                        color: "var(--vk-body-text)",
                        fontSize: "0.95rem",
                        lineHeight: 1.7,
                        fontWeight: 400,
                      }}
                    >
                      BEM KM FTI menyediakan kanal terbuka dan aman untuk mendengar aspirasimu. Kamu dapat memilih untuk mengirimkannya secara anonim. Mari bersama kita wujudkan kampus yang lebih baik.
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Link
                      href="/layanan/aspirasi"
                      className="btn btn-primary btn-lg"
                      id="cta-open-aspirasi-btn"
                    >
                      <MessageSquare size={18} />
                      <span>Sampaikan Aspirasimu Sekarang</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "ormawa" || sec.key === "dinas_preview") {
          return (
            <section
              key={sec.key}
              className="section section-dark-alt"
              style={{ padding: "3.5rem 0", borderTop: "1px solid var(--vk-border)" }}
            >
              <div className="container" style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--vk-primary-dark)",
                    marginBottom: "2rem",
                  }}
                >
                  Sinergi Lembaga Kemahasiswaan Fakultas Teknologi Informasi (Klik logo untuk profil)
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "3rem",
                    flexWrap: "wrap",
                  }}
                >
                  {ormawaList.map((o) => (
                    <Link
                      key={o.slug}
                      href={`${basePath}/ormawa/${o.slug}`}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "0.5rem",
                        cursor: "pointer",
                      }}
                      title={o.title}
                    >
                      {o.logo && (
                        <img
                          src={o.logo}
                          alt={o.title}
                          style={{ height: "48px", objectFit: "contain" }}
                        />
                      )}
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--vk-primary-dark)",
                          fontWeight: 600,
                        }}
                      >
                        {o.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        return null;
      })}

      <ProgramModal
        proker={selectedProker}
        isOpen={prokerModalOpen}
        onClose={() => {
          setProkerModalOpen(false);
          setSelectedProker(null);
        }}
      />
    </div>
  );
}
