import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { KabinetHomeView } from "@/components/public/KabinetHomeView";

export default async function HomePage() {
  const bundle = await getActiveKabinetBundle();

  return (
    <PublicShell bundleOverride={bundle}>
      <KabinetHomeView bundle={bundle} />
    </PublicShell>
  );
}
