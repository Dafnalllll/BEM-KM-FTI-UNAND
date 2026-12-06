"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  DEFAULT_SECTIONS_CONFIG,
  DEFAULT_THEME,
  type CabinetTheme,
  type CardStyleOption,
  type CornerRadiusOption,
  type FontFamilyOption,
  type FontSizeScale,
  type HeroStyleOption,
  type NavbarStyleOption,
} from "@/lib/theme/types";
import { THEME_PRESETS, themeToCssVariables } from "@/lib/theme/presets";
import { validateThemeContrast } from "@/lib/theme/contrast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FONT_OPTIONS: FontFamilyOption[] = [
  "Poppins",
  "Inter",
  "Plus Jakarta Sans",
  "Nunito",
  "DM Sans",
  "Lora",
];

export function TampilanCustomizer({
  kabinetId,
  initialTheme,
  isReadOnly,
}: {
  kabinetId: string;
  initialTheme: CabinetTheme;
  isReadOnly: boolean;
}) {
  const router = useRouter();
  const [theme, setTheme] = useState<CabinetTheme>({
    ...DEFAULT_THEME,
    ...initialTheme,
    sections_config:
      initialTheme.sections_config?.length > 0
        ? initialTheme.sections_config
        : DEFAULT_SECTIONS_CONFIG,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const contrastResult = useMemo(() => validateThemeContrast(theme), [theme]);
  const previewVars = useMemo(
    () => themeToCssVariables(theme) as React.CSSProperties,
    [theme]
  );

  const applyPreset = (presetName: string) => {
    const preset = THEME_PRESETS.find((p) => p.name === presetName);
    if (!preset) return;
    setTheme((prev) => ({
      ...prev,
      ...preset.colors,
      preset_name: preset.name,
    }));
  };

  const handleReset = () => {
    setTheme({
      ...DEFAULT_THEME,
      sections_config: DEFAULT_SECTIONS_CONFIG,
    });
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const sorted = [...theme.sections_config].sort((a, b) => a.order - b.order);
    const target = index + dir;
    if (target < 0 || target >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[target];
    sorted[target] = temp;
    const reordered = sorted.map((s, i) => ({ ...s, order: i + 1 }));
    setTheme({ ...theme, sections_config: reordered });
  };

  const toggleSection = (key: string) => {
    setTheme({
      ...theme,
      sections_config: theme.sections_config.map((s) =>
        s.key === key ? { ...s, enabled: !s.enabled } : s
      ),
    });
  };

  const handleSave = async () => {
    if (isReadOnly) return;
    if (!contrastResult.valid) {
      setMsg(
        "Simpan diblokir: beberapa kombinasi warna belum memenuhi standar kontras WCAG AA (4.5:1)."
      );
      return;
    }

    setSaving(true);
    setMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { kabinet_id: _k, ...payload } = theme;
      const { error } = await supabase
        .from("cabinet_themes")
        .upsert({ kabinet_id: kabinetId, ...payload });

      if (error) {
        setMsg(`Gagal menyimpan tema: ${error.message}`);
        return;
      }

      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setMsg("Tampilan kabinet berhasil disimpan dan langsung diterapkan!");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const sortedSections = [...theme.sections_config].sort(
    (a, b) => a.order - b.order
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Pengaturan Tampilan &amp; Tema
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Ubah palet warna, tipografi, gaya komponen, dan susunan beranda per kabinet tanpa ubah kode.
          </p>
        </div>
        {!isReadOnly && (
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset ke Default
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={saving || !contrastResult.valid}
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan Tampilan"}
            </Button>
          </div>
        )}
      </div>

      {msg && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {msg}
        </div>
      )}

      {/* WCAG AA Contrast Status */}
      {!contrastResult.valid ? (
        <Card className="border-red-300 bg-red-50 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-red-900">
            <AlertTriangle className="h-5 w-5" />
            Peringatan Kontras WCAG AA (Simpan Diblokir)
          </div>
          <ul className="list-disc pl-5 text-xs text-red-800 space-y-1">
            {contrastResult.issues.map((issue, idx) => (
              <li key={idx}>
                {issue.pair}: rasio {issue.ratio}:1 (minimal {issue.required}:1)
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Seluruh kombinasi warna memenuhi standar keterbacaan WCAG AA (≥ 4.5:1).
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Presets */}
          <Card className="space-y-3">
            <h2 className="font-semibold text-[var(--color-heading)]">
              Preset Warna Siap Pakai
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  disabled={isReadOnly}
                  onClick={() => applyPreset(preset.name)}
                  className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                    theme.preset_name === preset.name
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                      : "border-[var(--color-card-border)] hover:bg-[var(--color-page-bg)]"
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: preset.colors.color_primary }}
                  />
                  <span className="truncate">{preset.name}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Color Pickers */}
          <Card className="space-y-4">
            <h2 className="font-semibold text-[var(--color-heading)]">
              Kustomisasi Warna
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  ["color_primary", "Warna Utama"],
                  ["color_primary_dark", "Warna Utama Gelap"],
                  ["color_primary_light", "Warna Utama Terang"],
                  ["color_accent", "Warna Aksen"],
                  ["color_page_bg", "Latar Halaman"],
                  ["color_alt_bg", "Latar Seksi Alternatif"],
                  ["color_card_bg", "Latar Kartu"],
                  ["color_footer_bg", "Latar Footer"],
                  ["color_heading_text", "Teks Judul"],
                  ["color_body_text", "Teks Isi"],
                ] as const
              ).map(([field, label]) => (
                <label
                  key={field}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-card-border)] px-3 py-2 text-xs"
                >
                  <span className="font-medium text-[var(--color-heading)]">
                    {label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[var(--color-body)]">
                      {theme[field]}
                    </span>
                    <input
                      type="color"
                      disabled={isReadOnly}
                      value={theme[field]}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          preset_name: "Kustom",
                          [field]: e.target.value.toUpperCase(),
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                  </div>
                </label>
              ))}
            </div>
          </Card>

          {/* Typography & Style */}
          <Card className="space-y-4">
            <h2 className="font-semibold text-[var(--color-heading)]">
              Tipografi &amp; Gaya Komponen
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <label className="text-xs font-medium">Jenis Font</label>
                <select
                  disabled={isReadOnly}
                  value={theme.font_family}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      font_family: e.target.value as FontFamilyOption,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Ukuran Teks Dasar</label>
                <select
                  disabled={isReadOnly}
                  value={theme.font_size_scale}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      font_size_scale: e.target.value as FontSizeScale,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  <option value="Normal">Normal (16px)</option>
                  <option value="Besar">Besar (18px)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Kelengkungan Sudut</label>
                <select
                  disabled={isReadOnly}
                  value={theme.corner_radius}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      corner_radius: e.target.value as CornerRadiusOption,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  <option value="Tajam">Tajam</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Membulat">Membulat</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Gaya Kartu</label>
                <select
                  disabled={isReadOnly}
                  value={theme.card_style}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      card_style: e.target.value as CardStyleOption,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  <option value="Bergaris">Bergaris</option>
                  <option value="Bayangan lembut">Bayangan lembut</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Gaya Navbar</label>
                <select
                  disabled={isReadOnly}
                  value={theme.navbar_style}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      navbar_style: e.target.value as NavbarStyleOption,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  <option value="Putih solid">Putih solid</option>
                  <option value="Warna utama">Warna utama</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Gaya Hero Beranda</label>
                <select
                  disabled={isReadOnly}
                  value={theme.hero_style}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      hero_style: e.target.value as HeroStyleOption,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-card-border)] bg-white px-3 py-2 text-sm"
                >
                  <option value="Foto penuh dengan overlay">
                    Foto penuh dengan overlay
                  </option>
                  <option value="Split dua kolom">Split dua kolom</option>
                  <option value="Warna polos">Warna polos</option>
                </select>
              </div>
            </div>

            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Opasitas Overlay Hero</span>
                <span>{Math.round(theme.overlay_opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={0.85}
                step={0.05}
                disabled={isReadOnly}
                value={theme.overlay_opacity}
                onChange={(e) =>
                  setTheme({
                    ...theme,
                    overlay_opacity: Number(e.target.value),
                  })
                }
                className="w-full"
              />
            </div>
          </Card>

          {/* Sections Order & Toggle */}
          <Card className="space-y-3">
            <h2 className="font-semibold text-[var(--color-heading)]">
              Susunan Seksi Beranda
            </h2>
            <div className="space-y-2">
              {sortedSections.map((sec, idx) => (
                <div
                  key={sec.key}
                  className="flex items-center justify-between rounded-lg border border-[var(--color-card-border)] px-3 py-2 text-sm"
                >
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={sec.enabled}
                      onChange={() => toggleSection(sec.key)}
                    />
                    <span>{sec.label}</span>
                  </label>
                  {!isReadOnly && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-[var(--color-page-bg)] disabled:opacity-30 cursor-pointer"
                        aria-label="Naikkan"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === sortedSections.length - 1}
                        className="p-1 rounded hover:bg-[var(--color-page-bg)] disabled:opacity-30 cursor-pointer"
                        aria-label="Turunkan"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--color-heading)]">
              Pratinjau Langsung
            </h2>
            <Badge variant="outline">{theme.preset_name}</Badge>
          </div>
          <div
            style={{
              ...previewVars,
              backgroundColor: "var(--color-page-bg)",
              color: "var(--color-body)",
              fontFamily: "var(--font-body)",
            }}
            className="overflow-hidden rounded-xl border border-[var(--color-card-border)] shadow-sm"
          >
            {/* Mini Navbar */}
            <div
              style={{
                backgroundColor:
                  theme.navbar_style === "Warna utama"
                    ? "var(--color-primary)"
                    : "var(--color-card-bg)",
                color:
                  theme.navbar_style === "Warna utama"
                    ? "#FFFFFF"
                    : "var(--color-heading)",
              }}
              className="px-4 py-3 border-b border-black/5 flex items-center justify-between text-xs font-semibold"
            >
              <span>BEM KM FTI</span>
              <span
                style={{
                  backgroundColor:
                    theme.navbar_style === "Warna utama"
                      ? "#FFFFFF"
                      : "var(--color-primary)",
                  color:
                    theme.navbar_style === "Warna utama"
                      ? "var(--color-primary-dark)"
                      : "#FFFFFF",
                  borderRadius: "var(--radius-btn)",
                }}
                className="px-2.5 py-1 text-[10px]"
              >
                Sampaikan Aspirasi
              </span>
            </div>

            {/* Mini Hero */}
            <div
              style={{ backgroundColor: "var(--color-heading)" }}
              className="p-6 text-white space-y-2"
            >
              <span
                style={{ backgroundColor: "var(--color-accent)" }}
                className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold text-[#1F3347]"
              >
                Kabinet Aktif
              </span>
              <h3 className="text-lg font-bold text-white">
                BEM KM FTI UNAND
              </h3>
              <p className="text-xs text-white/85">
                Contoh tampilan judul, teks isi, dan kartu pada tema terpilih.
              </p>
            </div>

            {/* Mini Card */}
            <div className="p-5 space-y-3">
              <div
                style={{
                  backgroundColor: "var(--color-card-bg)",
                  borderRadius: "var(--radius-base)",
                  border:
                    theme.card_style === "Bergaris"
                      ? "1px solid var(--color-card-border)"
                      : "none",
                  boxShadow:
                    theme.card_style === "Bayangan lembut"
                      ? "0 4px 16px rgba(31,51,71,0.08)"
                      : "none",
                }}
                className="p-4 space-y-1.5"
              >
                <p
                  style={{ color: "var(--color-heading)" }}
                  className="text-sm font-bold"
                >
                  Program Kerja Unggulan
                </p>
                <p style={{ color: "var(--color-body)" }} className="text-xs">
                  Kontras teks dan kartu tetap nyaman dibaca sesuai standar WCAG AA.
                </p>
              </div>
            </div>

            {/* Mini Footer */}
            <div
              style={{
                backgroundColor: "var(--color-footer-bg)",
                color: "var(--color-heading)",
              }}
              className="px-4 py-3 text-[11px] font-medium text-center"
            >
              Footer BEM KM FTI UNAND
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
