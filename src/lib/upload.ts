"use client";

export async function resizeImageFile(
  file: File,
  maxWidth = 1600,
  quality = 0.84
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const targetWidth = Math.round(bitmap.width * scale);
  const targetHeight = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;

  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

  const outType = file.type === "image/png" ? "image/png" : "image/webp";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outType, quality)
  );

  if (!blob) return file;
  const ext = outType === "image/png" ? "png" : "webp";
  const baseName = file.name.replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.${ext}`, { type: outType });
}

export async function uploadPublicMedia(
  file: File,
  folder = "general"
): Promise<{ url: string; path: string }> {
  const resized = await resizeImageFile(file);
  const formData = new FormData();
  formData.append("file", resized);
  formData.append("folder", folder);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Gagal mengunggah berkas.");
  }

  return { url: data.url, path: data.path };
}
