import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Users } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getActiveKabinetBundle();
  const unit = bundle.dinas.find((d) => d.slug === slug);
  return {
    title: unit ? `${unit.jenis} ${unit.nama_singkat}` : "Detail Dinas",
  };
}

export default async function DinasDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getActiveKabinetBundle();
  const { theme, dinas, staff, programs } = bundle;

  const unit = dinas.find((d) => d.slug === slug);
  if (!unit) notFound();

  const unitStaff = staff.filter((s) => s.dinas_id === unit.id);
  const unitPrograms = programs.filter((p) => p.dinas_id === unit.id);

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-12 lg:py-16 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            href="/dinas"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dinas &amp; Biro
          </Link>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            {unit.ikon_url && (
              <div className="h-20 w-20 rounded-2xl bg-[var(--color-card-bg)] border border-[var(--color-card-border)] p-3 flex items-center justify-center shrink-0">
                <Image
                  src={unit.ikon_url}
                  alt={unit.nama_singkat}
                  width={64}
                  height={64}
                  className="h-14 w-14 object-contain"
                />
              </div>
            )}
            <div className="space-y-2">
              <Badge variant="accent">{unit.jenis}</Badge>
              <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
                {unit.nama_singkat} — {unit.nama}
              </h1>
              <p className="text-base text-[var(--color-body)] max-w-3xl">
                {unit.deskripsi || unit.subjudul}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {unit.banner_url && (
            <div className="relative aspect-[21/9] w-full overflow-hidden rounded-[var(--radius-base)] border border-[var(--color-card-border)]">
              <Image
                src={unit.banner_url}
                alt={unit.nama}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Visi & Misi */}
          {(unit.visi || unit.misi.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {unit.visi && (
                <Card cardStyle={theme.card_style} className="lg:col-span-5">
                  <Badge>Visi</Badge>
                  <p className="mt-3 text-sm sm:text-base text-[var(--color-heading)] leading-relaxed">
                    &ldquo;{unit.visi}&rdquo;
                  </p>
                </Card>
              )}
              {unit.misi.length > 0 && (
                <Card cardStyle={theme.card_style} className="lg:col-span-7 space-y-3">
                  <Badge>Misi</Badge>
                  <ul className="space-y-2.5">
                    {unit.misi.map((m, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--color-body)]">
                        <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)] shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}

          {/* Profil & Staf */}
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[var(--color-heading)]">
                  Profil Pimpinan &amp; Staf
                </h2>
                <p className="text-sm text-[var(--color-body)]">
                  {unit.ketua_nama && `Kepala: ${unit.ketua_nama}`}
                  {unit.wakil_nama && ` • Sekretaris/Wakil: ${unit.wakil_nama}`}
                </p>
              </div>
            </div>

            {unitStaff.length === 0 ? (
              <Card cardStyle={theme.card_style} className="text-center py-10">
                <Users className="h-8 w-8 mx-auto text-[var(--color-primary)] mb-2" />
                <p className="text-sm text-[var(--color-body)]">
                  Data staf untuk {unit.jenis} {unit.nama_singkat} belum ditambahkan.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {unitStaff.map((person) => (
                  <Card key={person.id} cardStyle={theme.card_style} className="p-4 text-center">
                    <div className="relative mx-auto h-36 w-36 overflow-hidden rounded-xl bg-[var(--color-alt-bg)] mb-3">
                      {person.foto_url ? (
                        <Image
                          src={person.foto_url}
                          alt={person.nama}
                          fill
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-semibold text-[var(--color-primary-dark)]">
                          {person.nama.slice(0, 2)}
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm text-[var(--color-heading)]">
                      {person.nama}
                    </h3>
                    <p className="text-xs font-medium text-[var(--color-primary-dark)] mt-0.5">
                      {person.jabatan}
                    </p>
                    <p className="text-xs text-[var(--color-body)] mt-0.5">
                      {person.jurusan}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Program Kerja Unit */}
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-[var(--color-heading)]">
              Program Kerja {unit.nama_singkat}
            </h2>
            {unitPrograms.length === 0 ? (
              <Card cardStyle={theme.card_style} className="text-center py-8">
                <p className="text-sm text-[var(--color-body)]">
                  Belum ada program kerja yang tercatat untuk unit ini.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {unitPrograms.map((p) => (
                  <Card key={p.id} cardStyle={theme.card_style}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge
                        variant={
                          p.status === "Terlaksana"
                            ? "success"
                            : p.status === "Berjalan"
                            ? "accent"
                            : "outline"
                        }
                      >
                        {p.status}
                      </Badge>
                      <span className="text-xs text-[var(--color-body)]">{p.tanggal}</span>
                    </div>
                    <h3 className="font-semibold text-[var(--color-heading)]">{p.nama}</h3>
                    <p className="mt-2 text-sm text-[var(--color-body)]">{p.deskripsi}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
