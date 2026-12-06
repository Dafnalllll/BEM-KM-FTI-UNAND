import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getActiveKabinetBundle();
  const org = bundle.organisasi.find((o) => o.slug === slug);
  return {
    title: org ? `${org.nama_lengkap} (${org.nama})` : "Detail Lembaga",
  };
}

export default async function OrmawaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getActiveKabinetBundle();
  const org = bundle.organisasi.find((o) => o.slug === slug);
  if (!org) notFound();

  const instagramUrl = org.instagram_url || "#";
  const linkedinUrl = org.linkedin_url || "#";

  return (
    <PublicShell bundleOverride={bundle}>
      <div
        className="ormawa-full-view"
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
          <div style={{ marginBottom: "1.5rem" }}>
            <Link
              href="/tentang#ormawa-fti"
              style={{
                color: "var(--vk-primary-dark)",
                fontWeight: 600,
                fontSize: "0.95rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span>&larr;</span> Kembali ke Daftar Himpunan &amp; UKM
            </Link>
          </div>

          {/* Ormawa Header Identity */}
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
              {org.logo_url && (
                <img
                  src={org.logo_url}
                  alt={org.nama}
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
                {org.tipe} &bull; {org.departemen}
              </span>
              <h1
                style={{
                  fontSize: "clamp(1.65rem, 3.2vw, 2.25rem)",
                  fontWeight: 700,
                  color: "var(--vk-navy)",
                  lineHeight: 1.25,
                  margin: "0 0 0.35rem 0",
                }}
              >
                {org.nama_lengkap} ({org.nama})
              </h1>
              <p
                style={{
                  color: "var(--vk-body-text)",
                  fontSize: "0.95rem",
                  margin: 0,
                  lineHeight: 1.65,
                  fontWeight: 400,
                }}
              >
                Wadah pemersatu dan artikulasi karya mahasiswa {org.nama} FTI UNAND.
              </p>
            </div>
          </div>

          {/* 2-Column Body Content */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {/* Left Column: Profil Singkat & Kanal Resmi */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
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
                  Profil Singkat
                </h3>
                <p
                  style={{
                    color: "var(--vk-body-text)",
                    fontSize: "0.95rem",
                    lineHeight: 1.75,
                    margin: 0,
                    fontWeight: 400,
                  }}
                >
                  {org.deskripsi}
                </p>
              </div>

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
                    marginBottom: "1.15rem",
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
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  Kanal Resmi &amp; Media Sosial
                </h3>

                <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ flex: 1, minWidth: "160px" }}
                  >
                    <span>Instagram Resmi</span>
                  </a>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{
                      flex: 1,
                      minWidth: "160px",
                      background: "var(--vk-primary-light)",
                      color: "var(--vk-primary-dark)",
                    }}
                  >
                    <span>LinkedIn Page</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Visi & Misi */}
            <div
              style={{
                background: "var(--vk-card)",
                border: "1px solid var(--vk-border)",
                borderRadius: "12px",
                padding: "1.75rem",
                height: "fit-content",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--vk-primary-dark)",
                    marginBottom: "0.5rem",
                  }}
                >
                  VISI LEMBAGA
                </div>
                <div
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 600,
                    color: "var(--vk-navy)",
                    lineHeight: 1.65,
                  }}
                >
                  &ldquo;{org.visi}&rdquo;
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--vk-primary-dark)",
                    marginBottom: "0.85rem",
                  }}
                >
                  MISI UTAMA
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  {org.misi.map((m, idx) => (
                    <div
                      key={idx}
                      style={{ display: "flex", gap: "0.85rem", alignItems: "flex-start" }}
                    >
                      <div
                        style={{
                          width: "26px",
                          height: "26px",
                          borderRadius: "8px",
                          background: "var(--vk-soft-blue)",
                          color: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.8rem",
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
