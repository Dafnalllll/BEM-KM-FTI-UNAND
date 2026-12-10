import type { Metadata } from "next";
import { getActiveKabinetBundle, getPublicCalendarEvents } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { PublicCalendarView } from "@/components/public/PublicCalendarView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kalender FTI",
};

export default async function KalenderFtiPage() {
  const bundle = await getActiveKabinetBundle();
  const events = await getPublicCalendarEvents(bundle.kabinet.id);

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="section subhero-banner">
        <div className="container" style={{ textAlign: "center" }}>
          <div className="section-tag">Layanan Kami &bull; {bundle.kabinet.nama}</div>
          <h1
            className="section-title"
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              color: "var(--vk-navy)",
            }}
          >
            Kalender Kegiatan FTI
          </h1>
          <p className="section-subtitle" style={{ color: "var(--vk-body-text)" }}>
            Jadwal agenda publik akademik, kegiatan BEM KM FTI, himpunan/UKM, dan hari libur fakultas.
          </p>
          <div className="section-divider" />
        </div>
      </section>

      <section className="section section-dark-alt">
        <div className="container">
          <PublicCalendarView
            events={events}
            dinas={bundle.dinas}
            cardStyle={bundle.theme.card_style}
          />
        </div>
      </section>
    </PublicShell>
  );
}
