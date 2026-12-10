import type { Metadata } from "next";
import { LegacySpaMount } from "@/components/legacy/LegacySpaMount";

export const metadata: Metadata = {
  title: "Dinas Sinergi || BEM KM FTI UNAND",
};

export default function DinasSinergiPage() {
  return <LegacySpaMount />;
}
