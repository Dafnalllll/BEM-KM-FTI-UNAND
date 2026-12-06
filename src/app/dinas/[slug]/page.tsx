import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { DinasDetailClient } from "@/components/public/DinasDetailClient";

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

  const unit = bundle.dinas.find(
    (d) => d.slug.toLowerCase() === slug.toLowerCase()
  );
  if (!unit) notFound();

  const unitPhotos = bundle.dinasPhotos.filter((p) => p.dinas_id === unit.id);
  const unitStaff = bundle.staff.filter((s) => s.dinas_id === unit.id);
  const unitPrograms = bundle.programs.filter((p) => p.dinas_id === unit.id);

  return (
    <PublicShell bundleOverride={bundle}>
      <DinasDetailClient
        kabinet={bundle.kabinet}
        unit={unit}
        photos={unitPhotos}
        staff={unitStaff}
        programs={unitPrograms}
      />
    </PublicShell>
  );
}
