"use client";

import dynamic from "next/dynamic";

const LegacySpaShell = dynamic(() => import("./LegacySpaShell"), {
  ssr: false,
});

export function LegacySpaMount() {
  return <LegacySpaShell />;
}
