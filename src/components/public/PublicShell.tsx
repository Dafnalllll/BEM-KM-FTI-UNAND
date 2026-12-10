import React from "react";
import { getActiveKabinetBundle, type KabinetBundle } from "@/lib/queries/public";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export async function PublicShell({
  children,
  bundleOverride,
}: {
  children: React.ReactNode;
  bundleOverride?: KabinetBundle;
}) {
  const [bundle, user] = await Promise.all([
    bundleOverride ? Promise.resolve(bundleOverride) : getActiveKabinetBundle(),
    getCurrentUserProfile(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        settings={bundle.settings}
        kabinet={bundle.kabinet}
        menuItems={bundle.menuItems}
        navbarStyle={bundle.theme.navbar_style}
        user={user}
      />
      <main className="flex-1">{children}</main>
      <Footer settings={bundle.settings} kabinet={bundle.kabinet} />
    </div>
  );
}
