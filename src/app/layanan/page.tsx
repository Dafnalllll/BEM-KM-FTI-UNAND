import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MessageSquarePlus, SearchCheck, ArrowRight } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Layanan Kami",
};

export default async function LayananPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-14 lg:py-18 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="accent">Portal Layanan Mahasiswa</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
            Layanan Kami
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
            Akses cepat agenda resmi fakultas dan kanal penyampaian aspirasi mahasiswa FTI Universitas Andalas.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card cardStyle={bundle.theme.card_style} className="flex flex-col justify-between">
            <div>
              <div className="h-12 w-12 rounded-xl bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] flex items-center justify-center mb-4">
                <Calendar className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-[var(--color-heading)]">
                Kalender FTI
              </h2>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Jadwal kegiatan akademik, agenda BEM KM FTI, himpunan/UKM, dan hari libur dalam satu kalender terpadu.
              </p>
            </div>
            <Link
              href="/layanan/kalender"
              className="mt-6 cms-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium"
            >
              Buka Kalender FTI
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>

          <Card cardStyle={bundle.theme.card_style} className="flex flex-col justify-between">
            <div>
              <div className="h-12 w-12 rounded-xl bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] flex items-center justify-center mb-4">
                <MessageSquarePlus className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-[var(--color-heading)]">
                Sampaikan Aspirasi
              </h2>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Laporkan kendala akademik, fasilitas, UKT, atau saran kebijakan kepada pengurus BEM KM FTI secara aman.
              </p>
            </div>
            <Link
              href="/layanan/aspirasi"
              className="mt-6 cms-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium"
            >
              Kirim Aspirasi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>

          <Card cardStyle={bundle.theme.card_style} className="flex flex-col justify-between">
            <div>
              <div className="h-12 w-12 rounded-xl bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] flex items-center justify-center mb-4">
                <SearchCheck className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-[var(--color-heading)]">
                Lacak Aspirasi
              </h2>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Masukkan kode pelacakan (contoh: ASP-2026-XXXXXX) untuk memantau status dan balasan resmi.
              </p>
            </div>
            <Link
              href="/layanan/aspirasi/lacak"
              className="mt-6 cms-btn-outline inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium"
            >
              Lacak Status
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </div>
      </section>
    </PublicShell>
  );
}
