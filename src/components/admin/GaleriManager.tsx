"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Trash2, Upload, Loader2 } from "lucide-react";
import type { PublicGalleryAlbum } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPublicMedia } from "@/lib/upload";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function GaleriManager({
  kabinetId,
  initialAlbums,
  isReadOnly,
}: {
  kabinetId: string;
  initialAlbums: PublicGalleryAlbum[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [judul, setJudul] = useState("");
  const [slug, setSlug] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAlbumId, setUploadingAlbumId] = useState<string | null>(null);
  const [newCaption, setNewCaption] = useState("");

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.from("gallery_albums").insert({
        kabinet_id: kabinetId,
        judul: judul.trim(),
        slug: slug.trim().toLowerCase(),
        deskripsi: deskripsi.trim(),
        tanggal: tanggal || null,
        is_published: isPublished,
      });
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setShowCreate(false);
      setJudul("");
      setSlug("");
      setDeskripsi("");
      setTanggal("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleMultiUpload = async (
    albumId: string,
    files: FileList | null
  ) => {
    if (!files || files.length === 0 || isReadOnly) return;
    setUploadingAlbumId(albumId);
    try {
      const supabase = createSupabaseBrowserClient();
      const inserts = [];
      for (let i = 0; i < files.length; i++) {
        const { url } = await uploadPublicMedia(files[i], "galeri");
        inserts.push({
          kabinet_id: kabinetId,
          album_id: albumId,
          image_url: url,
          caption: newCaption.trim(),
          urutan: i + 1,
        });
      }
      if (inserts.length > 0) {
        await supabase.from("gallery_photos").insert(inserts);
        await supabase
          .from("gallery_albums")
          .update({ cover_url: inserts[0].image_url })
          .eq("id", albumId)
          .is("cover_url", null);
      }
      setNewCaption("");
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      router.refresh();
    } finally {
      setUploadingAlbumId(null);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (isReadOnly || !confirm("Hapus foto ini?")) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("gallery_photos").delete().eq("id", photoId);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  const handleDeleteAlbum = async (albumId: string, title: string) => {
    if (isReadOnly || !confirm(`Hapus album "${title}" beserta seluruh fotonya?`))
      return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("gallery_albums").delete().eq("id", albumId);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Galeri Kegiatan
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Buat album dan unggah beberapa foto sekaligus (otomatis dikompresi).
          </p>
        </div>
        {!isReadOnly && (
          <Button onClick={() => setShowCreate((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            Buat Album Baru
          </Button>
        )}
      </div>

      {showCreate && !isReadOnly && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">Buat Album Galeri</h2>
          <form onSubmit={handleCreateAlbum} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Judul Album</label>
                <Input
                  required
                  value={judul}
                  onChange={(e) => {
                    setJudul(e.target.value);
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9\s-]/g, "")
                        .trim()
                        .replace(/\s+/g, "-")
                    );
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Slug</label>
                <Input
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Tanggal</label>
                <Input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
            </div>
            <Textarea
              rows={2}
              placeholder="Deskripsi singkat album"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
            />
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Publikasikan album
            </label>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Album"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreate(false)}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-6">
        {initialAlbums.map((album) => (
          <Card key={album.id} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={album.is_published ? "success" : "accent"}>
                    {album.is_published ? "Published" : "Draft"}
                  </Badge>
                  {album.tanggal && (
                    <span className="text-xs text-[var(--color-body)]">
                      {album.tanggal}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                  {album.judul}
                </h3>
                {album.deskripsi && (
                  <p className="text-sm text-[var(--color-body)]">
                    {album.deskripsi}
                  </p>
                )}
              </div>
              {!isReadOnly && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeleteAlbum(album.id, album.judul)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-700" />
                  Hapus Album
                </Button>
              )}
            </div>

            {!isReadOnly && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-[var(--color-card-border)] bg-[var(--color-page-bg)] p-3">
                <Input
                  placeholder="Caption foto (opsional)"
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  className="max-w-xs"
                />
                <label className="inline-flex">
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleMultiUpload(album.id, e.target.files)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={uploadingAlbumId === album.id}
                    onClick={(e) => {
                      const input = e.currentTarget
                        .previousElementSibling as HTMLInputElement | null;
                      input?.click();
                    }}
                  >
                    {uploadingAlbumId === album.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploadingAlbumId === album.id
                      ? "Mengunggah..."
                      : "Unggah Banyak Foto"}
                  </Button>
                </label>
              </div>
            )}

            {album.photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {album.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[var(--color-card-border)]"
                  >
                    <Image
                      src={photo.image_url}
                      alt={photo.caption || album.judul}
                      fill
                      className="object-cover"
                    />
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-700 shadow hover:bg-white cursor-pointer"
                        aria-label="Hapus foto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
