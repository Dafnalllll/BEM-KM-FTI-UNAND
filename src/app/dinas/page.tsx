import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { DinasListClient } from "@/components/public/DinasListClient";

export const metadata: Metadata = {
  title: "Dinas & Biro",
};

export default async function DinasPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <DinasListClient dinas={bundle.dinas} staff={bundle.staff} />
    </PublicShell>
  );
}
