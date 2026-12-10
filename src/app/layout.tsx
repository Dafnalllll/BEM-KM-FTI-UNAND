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
      : { icon: "/BEM.webp" },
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
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fredoka+One&family=Great+Vibes&family=Inter:wght@400;500;600;700&family=Lora:wght@400;600;700&family=Montserrat:wght@700;800;900&family=Nunito:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,600&family=Titan+One&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
