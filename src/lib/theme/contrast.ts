import { CabinetTheme } from "./types";

function hexToRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const num = parseInt(cleaned, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return 0;
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export interface ContrastIssue {
  pair: string;
  ratio: number;
  required: number;
}

export function validateThemeContrast(theme: Pick<
  CabinetTheme,
  | "color_heading_text"
  | "color_body_text"
  | "color_page_bg"
  | "color_alt_bg"
  | "color_card_bg"
  | "color_footer_bg"
  | "color_primary"
>): { valid: boolean; issues: ContrastIssue[] } {
  const checks: Array<{ pair: string; fg: string; bg: string; required: number }> = [
    { pair: "Teks Judul vs Latar Halaman", fg: theme.color_heading_text, bg: theme.color_page_bg, required: 4.5 },
    { pair: "Teks Isi vs Latar Halaman", fg: theme.color_body_text, bg: theme.color_page_bg, required: 4.5 },
    { pair: "Teks Judul vs Latar Kartu", fg: theme.color_heading_text, bg: theme.color_card_bg, required: 4.5 },
    { pair: "Teks Isi vs Latar Kartu", fg: theme.color_body_text, bg: theme.color_card_bg, required: 4.5 },
    { pair: "Teks Isi vs Latar Selang-seling", fg: theme.color_body_text, bg: theme.color_alt_bg, required: 4.5 },
    { pair: "Teks Judul vs Latar Footer", fg: theme.color_heading_text, bg: theme.color_footer_bg, required: 4.5 },
    { pair: "Teks Putih vs Tombol Utama", fg: "#FFFFFF", bg: theme.color_primary, required: 4.5 },
  ];

  const issues: ContrastIssue[] = [];
  for (const c of checks) {
    const ratio = getContrastRatio(c.fg, c.bg);
    if (ratio < c.required) {
      issues.push({ pair: c.pair, ratio, required: c.required });
    }
  }
  return { valid: issues.length === 0, issues };
}
