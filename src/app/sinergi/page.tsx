import type { Metadata } from "next";
import { LegacySpaMount } from "@/components/legacy/LegacySpaMount";

export const metadata: Metadata = {
  title: "Sinergi || BEM KM FTI UNAND",
};

export default function SinergiPage() {
  return <LegacySpaMount />;
}
