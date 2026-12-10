import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Archive } from "lucide-react";
import { getActiveKabinetBundle, getArchivedKabinets } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Arsip Kabinet",
};

export default async function KabinetArchivePage() {
  const [bundle, kabinets] = await Promise.all([
    getActiveKabinetBundle(),
    getArchivedKabinets(),
  ]);

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-14 lg:py-18 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="accent">Sejarah Kepengurusan</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
            Arsip Kabinet BEM KM FTI
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
            Jejak kepengurusan, program kerja, dan dokumentasi kabinet BEM KM FTI Universitas Andalas lintas periode.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kabinets.map((k) => (
              <Link key={k.id} href={`/kabinet/${k.slug}`} className="group block">
                <Card
                  cardStyle={bundle.theme.card_style}
                  className="h-full flex flex-col justify-between hover:border-[var(--color-primary)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <Badge variant={k.status === "Aktif" ? "success" : "outline"}>
                        {k.status}
                      </Badge>
                      <span className="text-xs font-medium text-[var(--color-body)]">
                        Periode {k.periode}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {k.logo_url ? (
                        <Image
                          src={k.logo_url}
                          alt={k.nama}
                          width={48}
                          height={48}
                          className="h-12 w-12 object-contain rounded-lg"
                        />
                      ) : (
                        <Archive className="h-10 w-10 text-[var(--color-primary)]" />
                      )}
                      <h2 className="text-lg font-bold text-[var(--color-heading)] group-hover:text-[var(--color-primary-dark)]">
                        {k.nama}
                      </h2>
                    </div>
                    <p className="mt-3 text-sm text-[var(--color-body)] line-clamp-3">
                      {k.tagline || k.deskripsi}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[var(--color-card-border)] flex items-center justify-end text-xs font-medium text-[var(--color-primary-dark)]">
                    Buka arsip kabinet
                    <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
