import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2 } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Dinas & Biro",
};

export default async function DinasPage() {
  const bundle = await getActiveKabinetBundle();
  const { kabinet, theme, dinas } = bundle;

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-14 lg:py-18 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="accent">{kabinet.nama}</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
            Dinas &amp; Biro
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
            Mengenal unit kerja yang menjalankan program, advokasi, dan pelayanan di BEM KM FTI Universitas Andalas.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {dinas.length === 0 ? (
            <Card cardStyle={theme.card_style} className="text-center py-12">
              <p className="text-sm text-[var(--color-body)]">
                Belum ada data Dinas atau Biro yang dipublikasikan.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dinas.map((d) => (
                <Link key={d.id} href={`/dinas/${d.slug}`} className="group block">
                  <Card
                    cardStyle={theme.card_style}
                    className="h-full flex flex-col justify-between hover:border-[var(--color-primary)] hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="flex items-start gap-4">
                        <div className="h-14 w-14 rounded-xl bg-[var(--color-primary-light)] p-2 shrink-0 flex items-center justify-center">
                          {d.ikon_url ? (
                            <Image
                              src={d.ikon_url}
                              alt={d.nama_singkat}
                              width={44}
                              height={44}
                              className="h-10 w-10 object-contain"
                            />
                          ) : (
                            <Building2 className="h-6 w-6 text-[var(--color-primary-dark)]" />
                          )}
                        </div>
                        <div>
                          <Badge variant="outline">{d.jenis}</Badge>
                          <h2 className="mt-1 font-bold text-lg text-[var(--color-heading)] group-hover:text-[var(--color-primary-dark)] transition-colors">
                            {d.nama_singkat}
                          </h2>
                          <p className="text-xs text-[var(--color-body)]">{d.nama}</p>
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-[var(--color-body)] leading-relaxed">
                        {d.subjudul || d.deskripsi}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[var(--color-card-border)] flex items-center justify-between text-xs">
                      <span className="text-[var(--color-body)]">
                        {d.ketua_nama ? `Pimpinan: ${d.ketua_nama}` : "Lihat detail"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--color-primary-dark)]">
                        Profil &amp; Staf
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
