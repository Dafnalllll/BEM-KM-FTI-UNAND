import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Archive } from "lucide-react";
import { getKabinetBundleBySlug } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { KabinetHomeView } from "@/components/public/KabinetHomeView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getKabinetBundleBySlug(slug);
  return {
    title: bundle ? `Arsip ${bundle.kabinet.nama}` : "Arsip Kabinet",
  };
}

export default async function KabinetSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getKabinetBundleBySlug(slug);
  if (!bundle) notFound();

  return (
    <PublicShell bundleOverride={bundle}>
      <div className="bg-[var(--color-primary-light)] border-b border-[var(--color-card-border)] py-2.5 px-4 text-center text-xs sm:text-sm text-[var(--color-primary-dark)]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Archive className="h-4 w-4" />
          Anda sedang melihat arsip {bundle.kabinet.nama} ({bundle.kabinet.periode}).
        </span>{" "}
        <Link href="/kabinet" className="underline font-semibold ml-1">
          Lihat semua arsip
        </Link>
      </div>
      <KabinetHomeView bundle={bundle} />
    </PublicShell>
  );
}
