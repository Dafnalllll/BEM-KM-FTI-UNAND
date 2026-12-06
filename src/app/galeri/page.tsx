import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { GaleriClient } from "@/components/public/GaleriClient";

export const metadata: Metadata = {
  title: "Galeri Kegiatan",
};

export default async function GaleriPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <div className="gallery-page">
        <section className="section subhero-banner">
          <div className="container text-center" style={{ textAlign: "center" }}>
            <div className="section-tag">Jejak Langkah &amp; Dokumentasi</div>
            <h1
              className="section-title"
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
                color: "var(--vk-navy)",
              }}
            >
              Galeri {bundle.kabinet.nama}
            </h1>
            <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
              Rekaman visual dedikasi, kebersamaan, dan dinamika pergerakan fungsionaris BEM KM FTI Universitas Andalas.
            </p>
            <div className="section-divider" />
          </div>
        </section>

        <section
          className="section section-dark-alt"
          style={{ background: "var(--vk-surface-alt)" }}
        >
          <div className="container">
            <GaleriClient albums={bundle.gallery} />
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
