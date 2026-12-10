import type { Metadata } from "next";
import { LegacySpaMount } from "@/components/legacy/LegacySpaMount";

export const metadata: Metadata = {
  title: "Dinas Nexus Inspirasi || BEM KM FTI UNAND",
};

export default function DinasNexusPage() {
  return <LegacySpaMount />;
}
