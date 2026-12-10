import type { Metadata } from "next";
import { LegacySpaMount } from "@/components/legacy/LegacySpaMount";

export const metadata: Metadata = {
  title: "BEM KM FTI UNAND",
};

export default function HomePage() {
  return <LegacySpaMount />;
}
