import type { Metadata } from "next";
import { getActiveKabinetBundle, getPublicCalendarEvents } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { PublicCalendarView } from "@/components/public/PublicCalendarView";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Kalender FTI",
};

export default async function KalenderFtiPage() {
  const bundle = await getActiveKabinetBundle();
  const events = await getPublicCalendarEvents(bundle.kabinet.id);

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-12 lg:py-16 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="accent">Layanan Kami • {bundle.kabinet.nama}</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
            Kalender Kegiatan FTI
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
            Jadwal agenda publik akademik, kegiatan BEM KM FTI, himpunan/UKM, dan hari libur fakultas.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
