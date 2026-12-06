import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { AspirasiForm } from "@/components/public/AspirasiForm";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
      <section className="py-12 lg:py-16 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <Badge variant="accent">Kanal Advokasi • {bundle.kabinet.nama}</Badge>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
              Sampaikan Aspirasi Mahasiswa
            </h1>
            <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
              Suara Anda dijaga kerahasiaannya. Gunakan formulir ini untuk menyampaikan keluhan akademik, fasilitas, UKT, maupun saran kebijakan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {STEPS.map((s) => (
              <Card key={s.step} cardStyle={bundle.theme.card_style} className="p-4">
                <p className="text-xs font-bold text-[var(--color-primary-dark)]">
                  {s.step}
                </p>
                <p className="mt-1 text-xs text-[var(--color-body)]">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <AspirasiForm cardStyle={bundle.theme.card_style} />
        </div>
      </section>
    </PublicShell>
  );
}
