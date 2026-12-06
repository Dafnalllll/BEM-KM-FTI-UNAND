import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { ProgramFilterList } from "@/components/public/ProgramFilterList";

export const metadata: Metadata = {
  title: "Program Kerja",
};

export default async function ProgramKerjaPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <div className="programs-page">
        <section className="section subhero-banner">
          <div className="container text-center" style={{ textAlign: "center" }}>
            <div className="section-tag">Agenda &amp; Realisasi</div>
            <h1
              className="section-title"
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
                color: "var(--vk-navy)",
              }}
            >
              Program Kerja Kabinet
            </h1>
            <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
              Eksplorasi seluruh inisiatif pergerakan, pengabdian, kompetisi, dan pelayanan BEM KM FTI {bundle.kabinet.nama}.
            </p>
            <div className="section-divider" />
          </div>
        </section>

        <section className="section section-dark-alt">
          <div className="container">
            <ProgramFilterList
              programs={bundle.programs}
              dinas={bundle.dinas}
            />
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
