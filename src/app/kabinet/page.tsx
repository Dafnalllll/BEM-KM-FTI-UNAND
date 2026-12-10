import type { Metadata } from "next";
import { LegacySpaMount } from "@/components/legacy/LegacySpaMount";

export const metadata: Metadata = {
  title: "Kabinet || BEM KM FTI UNAND",
};

export default function KabinetSelectorPage() {
  return <LegacySpaMount />;
}
