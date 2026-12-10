import type { MetadataRoute } from "next";
import { getActiveKabinetBundle, getArchivedKabinets } from "@/lib/queries/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bemftiunand.com";

  const [bundle, kabinets] = await Promise.all([
    getActiveKabinetBundle(),
    getArchivedKabinets(),
  ]);

  const staticRoutes = [
    "",
    "/kabinet",
    "/kabinet/arsip",
    "/sinergi",
    "/nexus",
    "/vismayakriya",
    "/tentang",
    "/dinas",
    "/program-kerja",
    "/galeri",
    "/layanan",
    "/layanan/kalender",
    "/layanan/aspirasi",
    "/layanan/aspirasi/lacak",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  const dinasRoutes = bundle.dinas.map((d) => ({
    url: `${baseUrl}/dinas/${d.slug}`,
    lastModified: new Date(),
  }));

  const ormawaRoutes = bundle.organisasi.map((o) => ({
    url: `${baseUrl}/ormawa/${o.slug}`,
    lastModified: new Date(),
  }));

  const kabinetRoutes = kabinets.map((k) => ({
    url: `${baseUrl}/kabinet/${k.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...dinasRoutes, ...ormawaRoutes, ...kabinetRoutes];
}
