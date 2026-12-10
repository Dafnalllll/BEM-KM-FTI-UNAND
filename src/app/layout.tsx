import type { Metadata } from "next";
import "./globals.css";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { themeToCssVariables } from "@/lib/theme/presets";

export async function generateMetadata(): Promise<Metadata> {
  const { kabinet, settings } = await getActiveKabinetBundle();
  return {
    title: {
      default: `${settings.nama_organisasi} — ${kabinet.nama}`,
      template: `%s | ${settings.nama_organisasi}`,
    },
    description: kabinet.tagline || kabinet.deskripsi,
    icons: settings.favicon_url
      ? { icon: settings.favicon_url }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = await getActiveKabinetBundle();
  const cssVars = themeToCssVariables(theme) as React.CSSProperties;

  return (
    <html lang="id" style={cssVars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Lora:wght@400;600;700&family=Nunito:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
