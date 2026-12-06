import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { AspirasiForm } from "@/components/public/AspirasiForm";

export const metadata: Metadata = {
  title: "Sampaikan Aspirasi",
};

const STEPS = [
  { step: "1. Baru", desc: "Aspirasi diterima sistem dan mendapat kode lacak." },
  { step: "2. Diproses", desc: "Pengurus meninjau dan menugaskan ke dinas terkait." },
  { step: "3. Ditindaklanjuti", desc: "Dinas berkoordinasi atau mengaudisi ke pihak terkait." },
  { step: "4. Selesai", desc: "Tanggapan resmi dipublikasikan pada halaman lacak." },
];

export default async function AspirasiPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <div className="aspiration-page">
        <section className="section subhero-banner">
          <div className="container text-center" style={{ textAlign: "center" }}>
            <div className="section-tag">Kanal Aspirasi Terbuka</div>
            <h1
              className="section-title"
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
                color: "var(--vk-navy)",
              }}
            >
              Sampaikan Aspirasi Mahasiswa
            </h1>
            <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
              Ruang aman dan transparan bagi civitas akademika FTI untuk menyampaikan keluhan fasilitas, kendala akademik, advokasi UKT, maupun ide pengembangan kampus.
            </p>
            <div className="section-divider" />
          </div>
        </section>

        <section className="section section-dark-alt">
          <div className="container" style={{ maxWidth: "860px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                gap: "0.75rem",
                marginBottom: "1.75rem",
              }}
            >
              {STEPS.map((s) => (
                <div
                  key={s.step}
                  style={{
                    background: "var(--vk-card)",
                    border: "1px solid var(--vk-border)",
                    borderRadius: "12px",
                    padding: "1rem",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <p
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "var(--vk-primary-dark)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    {s.step}
                  </p>
                  <p
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--vk-body-text)",
                      margin: 0,
                    }}
                  >
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>

            <AspirasiForm cardStyle={bundle.theme.card_style} />
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
