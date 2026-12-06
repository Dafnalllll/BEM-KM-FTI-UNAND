"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";
import type { PublicMenuItem } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function MenuManager({
  kabinetId,
  initialItems,
  isReadOnly,
}: {
  kabinetId: string;
  initialItems: PublicMenuItem[];
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleAdd = () => {
    setItems([
      ...items,
      {
        id: `new-${Date.now()}`,
        label: "Menu Baru",
        href: "/",
        parent_id: null,
        urutan: items.length + 1,
        is_visible: true,
      },
    ]);
  };

  const handleSave = async () => {
    if (isReadOnly) return;
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.from("menu_items").delete().eq("kabinet_id", kabinetId);
      if (items.length > 0) {
        await supabase.from("menu_items").insert(
          items.map((item, idx) => ({
            kabinet_id: kabinetId,
            label: item.label.trim(),
            href: item.href.trim(),
            parent_id: null,
            urutan: idx + 1,
            is_visible: item.is_visible,
          }))
        );
      }
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setMsg("Menu navigasi berhasil disimpan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Manajemen Menu Navigasi
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Atur urutan dan visibilitas menu. Tombol &ldquo;Sampaikan Aspirasi&rdquo; dan &ldquo;Login Pengurus&rdquo; selalu tampil di navbar.
          </p>
        </div>
        {!isReadOnly && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleAdd}>
              <Plus className="h-4 w-4" />
              Tambah Menu
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan Menu"}
            </Button>
          </div>
        )}
      </div>

      {msg && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {msg}
        </div>
      )}

      <Card className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center border-b border-[var(--color-card-border)] pb-3 last:border-b-0 last:pb-0"
          >
            <div className="md:col-span-4">
              <Input
                disabled={isReadOnly}
                value={item.label}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setItems(next);
                }}
              />
            </div>
            <div className="md:col-span-4">
              <Input
                disabled={isReadOnly}
                value={item.href}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], href: e.target.value };
                  setItems(next);
                }}
              />
            </div>
            <div className="md:col-span-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={isReadOnly}
                checked={item.is_visible}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], is_visible: e.target.checked };
                  setItems(next);
                }}
              />
              <span>Tampilkan</span>
            </div>
            <div className="md:col-span-1 flex justify-end">
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
