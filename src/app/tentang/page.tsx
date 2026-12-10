import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Tentang Kabinet",
};

export default async function TentangPage() {
  const bundle = await getActiveKabinetBundle();
  const { kabinet, theme, staff } = bundle;
  const kabinetInti = staff.filter((s) => s.is_kabinet_inti);

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-14 lg:py-20 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Badge variant="accent">Profil Kabinet • {kabinet.periode}</Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
              {kabinet.nama}
            </h1>
            <p className="text-base text-[var(--color-body)] leading-relaxed">
              {kabinet.deskripsi}
            </p>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <Card cardStyle={theme.card_style} className="h-full">
              <Badge>Visi</Badge>
              <h2 className="mt-3 text-xl font-bold text-[var(--color-heading)]">
                Visi Kabinet
              </h2>
              <p className="mt-3 text-base text-[var(--color-body)] leading-relaxed">
                &ldquo;{kabinet.visi}&rdquo;
              </p>
            </Card>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold text-[var(--color-heading)]">
              Misi Kabinet
            </h2>
            {kabinet.misi.map((m, i) => (
              <Card key={i} cardStyle={theme.card_style} className="flex gap-3.5 items-start">
                <CheckCircle2 className="h-5 w-5 text-[var(--color-primary)] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-[var(--color-heading)]">{m.title}</h3>
                  <p className="mt-1 text-sm text-[var(--color-body)]">{m.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Filosofi Nama & Lambang */}
      <section className="py-14 lg:py-16 bg-[var(--color-alt-bg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <Badge variant="accent">Filosofi &amp; Makna</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                Filosofi {kabinet.nama}
              </h2>
              <p className="text-base text-[var(--color-body)] leading-relaxed">
                {kabinet.filosofi_nama}
              </p>
            </div>
            {kabinet.logo_url && (
              <div className="lg:col-span-4 flex justify-center">
                <Card cardStyle={theme.card_style} className="p-8 flex items-center justify-center">
                  <Image
                    src={kabinet.logo_url}
                    alt={`Logo ${kabinet.nama}`}
                    width={160}
                    height={160}
                    className="h-36 w-36 object-contain"
                  />
                </Card>
              </div>
            )}
          </div>

          {kabinet.filosofi_detail.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {kabinet.filosofi_detail.map((item, i) => (
                <Card key={i} cardStyle={theme.card_style}>
                  <h3 className="font-semibold text-[var(--color-heading)]">
                    {item.element}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                    {item.meaning}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Struktur Organisasi / Kabinet Inti */}
      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-[var(--color-heading)]">
              Pimpinan Inti Kabinet
            </h2>
            <p className="text-sm text-[var(--color-body)]">
              Gubernur, Wakil Gubernur, Sekretaris Daerah, dan Bendahara Daerah
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {kabinetInti.map((person) => (
              <Card key={person.id} cardStyle={theme.card_style} className="p-4 text-center">
                <div className="relative mx-auto h-40 w-40 overflow-hidden rounded-xl bg-[var(--color-alt-bg)] mb-3">
                  {person.foto_url && (
                    <Image
                      src={person.foto_url}
                      alt={person.nama}
                      fill
                      className="object-cover object-top"
                    />
                  )}
                </div>
                <h3 className="font-semibold text-[var(--color-heading)]">
                  {person.nama}
                </h3>
                <p className="text-xs font-medium text-[var(--color-primary-dark)] mt-0.5">
                  {person.jabatan}
                </p>
                <p className="text-xs text-[var(--color-body)] mt-0.5">
                  {person.jurusan} {person.angkatan ? `• ${person.angkatan}` : ""}
                </p>
              </Card>
            ))}
          </div>

          {kabinet.struktur_image_url && (
            <div className="pt-6">
              <h3 className="text-xl font-bold text-[var(--color-heading)] mb-4">
                Bagan Struktur Organisasi
              </h3>
              <Card cardStyle={theme.card_style} className="p-4">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
                  <Image
                    src={kabinet.struktur_image_url}
                    alt={`Struktur Organisasi ${kabinet.nama}`}
                    fill
                    className="object-contain"
                  />
                </div>
              </Card>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
