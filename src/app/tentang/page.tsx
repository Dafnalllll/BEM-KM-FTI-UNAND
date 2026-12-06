import type { Metadata } from "next";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { TentangClient } from "@/components/public/TentangClient";

export const metadata: Metadata = {
  title: "Tentang Kabinet",
};

export default async function TentangPage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <TentangClient
        kabinet={bundle.kabinet}
        filosofi={bundle.filosofi}
        staff={bundle.staff}
        dinas={bundle.dinas}
        organisasi={bundle.organisasi}
      />
    </PublicShell>
  );
}
