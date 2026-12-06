"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Upload, Loader2, X } from "lucide-react";
import { uploadPublicMedia } from "@/lib/upload";
import { Button } from "@/components/ui/button";

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  disabled?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const { url } = await uploadPublicMedia(file, folder);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[var(--color-heading)]">
        {label}
      </label>

      {value && (
        <div className="relative h-32 w-48 overflow-hidden rounded-lg border border-[var(--color-card-border)] bg-[var(--color-page-bg)]">
          <Image src={value} alt={label} fill className="object-cover" />
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-700 shadow hover:bg-white cursor-pointer"
              aria-label="Hapus gambar"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {!disabled && (
        <div className="flex items-center gap-2">
          <label className="inline-flex">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
              disabled={uploading}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={(e) => {
                const input = (e.currentTarget.previousElementSibling as HTMLInputElement | null);
                input?.click();
              }}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Mengunggah..." : "Unggah Gambar"}
            </Button>
          </label>
          <span className="text-xs text-[var(--color-body)]">
            JPG/PNG/WebP, maks 5 MB
          </span>
        </div>
      )}

      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
