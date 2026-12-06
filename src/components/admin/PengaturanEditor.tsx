"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "./ImageUploadField";

export function PengaturanEditor({
  kabinetId,
  initialSettings,
  isReadOnly,
}: {
  kabinetId: string;
  initialSettings: PublicSiteSettings;
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("site_settings")
        .upsert({ kabinet_id: kabinetId, ...form });
      if (error) {
        setMsg(`Gagal menyimpan: ${error.message}`);
        return;
      }
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setMsg("Pengaturan situs berhasil disimpan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Pengaturan Situs
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Identitas organisasi, kontak, media sosial, dan teks footer.
          </p>
        </div>
        {!isReadOnly && (
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        )}
      </div>

      {msg && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {msg}
        </div>
      )}

      <Card className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nama Organisasi</label>
            <Input
              disabled={isReadOnly}
              value={form.nama_organisasi}
              onChange={(e) => setForm({ ...form, nama_organisasi: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Subjudul</label>
            <Input
              disabled={isReadOnly}
              value={form.subjudul_organisasi}
              onChange={(e) =>
                setForm({ ...form, subjudul_organisasi: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email Resmi</label>
            <Input
              type="email"
              disabled={isReadOnly}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Telepon / WhatsApp</label>
            <Input
              disabled={isReadOnly}
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Instagram URL</label>
            <Input
              disabled={isReadOnly}
              value={form.instagram_url}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">LinkedIn URL</label>
            <Input
              disabled={isReadOnly}
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">YouTube URL</label>
            <Input
              disabled={isReadOnly}
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">TikTok URL</label>
            <Input
              disabled={isReadOnly}
              value={form.tiktok_url}
              onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Alamat Sekretariat</label>
          <Textarea
            rows={2}
            disabled={isReadOnly}
            value={form.alamat}
            onChange={(e) => setForm({ ...form, alamat: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Teks Footer</label>
          <Input
            disabled={isReadOnly}
            value={form.teks_footer}
            onChange={(e) => setForm({ ...form, teks_footer: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <ImageUploadField
            label="Logo Organisasi"
            value={form.logo_url}
            onChange={(url) => setForm({ ...form, logo_url: url })}
            folder="site-logo"
            disabled={isReadOnly}
          />
          <ImageUploadField
            label="Favicon"
            value={form.favicon_url}
            onChange={(url) => setForm({ ...form, favicon_url: url })}
            folder="site-favicon"
            disabled={isReadOnly}
          />
        </div>
      </Card>
    </form>
  );
}
