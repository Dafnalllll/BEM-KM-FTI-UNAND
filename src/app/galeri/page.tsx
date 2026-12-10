import type { Metadata } from "next";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Galeri Kegiatan",
};

export default async function GaleriPage() {
  const bundle = await getActiveKabinetBundle();
  const { kabinet, theme, gallery } = bundle;

  return (
    <PublicShell bundleOverride={bundle}>
      <section className="py-14 lg:py-18 bg-[var(--color-alt-bg)] border-b border-[var(--color-card-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="accent">Dokumentasi • {kabinet.nama}</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-heading)]">
            Galeri Kegiatan
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--color-body)]">
            Arsip visual kegiatan, pengabdian, dan momen kebersamaan mahasiswa FTI Universitas Andalas.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {gallery.length === 0 ? (
            <Card cardStyle={theme.card_style} className="text-center py-14">
              <ImageIcon className="h-8 w-8 mx-auto text-[var(--color-primary)] mb-2" />
              <p className="text-sm text-[var(--color-body)]">
                Belum ada album galeri yang dipublikasikan.
              </p>
            </Card>
          ) : (
            gallery.map((album) => (
              <div key={album.id} className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[var(--color-card-border)] pb-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-heading)]">
                      {album.judul}
                    </h2>
                    {album.deskripsi && (
                      <p className="mt-1 text-sm text-[var(--color-body)]">
                        {album.deskripsi}
                      </p>
                    )}
                  </div>
                  {album.tanggal && (
                    <Badge variant="outline">{album.tanggal}</Badge>
                  )}
                </div>

                {album.photos.length === 0 ? (
                  <p className="text-sm text-[var(--color-body)]">
                    Belum ada foto di dalam album ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {album.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="overflow-hidden rounded-[var(--radius-base)] border border-[var(--color-card-border)] bg-[var(--color-card-bg)]"
                      >
                        <div className="relative aspect-[16/10] w-full">
                          <Image
                            src={photo.image_url}
                            alt={photo.caption || album.judul}
                            fill
                            className="object-cover"
                          />
                        </div>
                        {photo.caption && (
                          <div className="px-4 py-3 text-sm text-[var(--color-body)]">
                            {photo.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </PublicShell>
  );
}
