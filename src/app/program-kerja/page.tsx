import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { ProgramFilterList } from "@/components/public/ProgramFilterList";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Program Kerja",
};

export default async function ProgramKerjaPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-14 lg:py-18 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="accent">{bundle.kabinet.nama}</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
            Program Kerja
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
            Daftar lengkap program kerja dan agenda strategis seluruh dinas &amp; biro BEM KM FTI UNAND.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProgramFilterList
            programs={bundle.programs}
            dinas={bundle.dinas}
            cardStyle={bundle.theme.card_style}
          />
        </div>
      </section>
    </PublicShell>
  );
}
