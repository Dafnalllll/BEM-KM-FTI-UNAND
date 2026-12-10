import { CabinetTheme, DEFAULT_THEME } from "./types";

export interface ThemePreset {
  name: string;
  colors: Pick<
    CabinetTheme,
    | "color_primary"
    | "color_primary_dark"
    | "color_primary_light"
    | "color_accent"
    | "color_page_bg"
    | "color_alt_bg"
    | "color_card_bg"
    | "color_footer_bg"
    | "color_heading_text"
    | "color_body_text"
  >;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: "Biru Lembut",
    colors: {
      color_primary: DEFAULT_THEME.color_primary,
      color_primary_dark: DEFAULT_THEME.color_primary_dark,
      color_primary_light: DEFAULT_THEME.color_primary_light,
      color_accent: DEFAULT_THEME.color_accent,
      color_page_bg: DEFAULT_THEME.color_page_bg,
      color_alt_bg: DEFAULT_THEME.color_alt_bg,
      color_card_bg: DEFAULT_THEME.color_card_bg,
      color_footer_bg: DEFAULT_THEME.color_footer_bg,
      color_heading_text: DEFAULT_THEME.color_heading_text,
      color_body_text: DEFAULT_THEME.color_body_text,
    },
  },
  {
    name: "Hijau Sage",
    colors: {
      color_primary: "#4C7A67",
      color_primary_dark: "#34594A",
      color_primary_light: "#DCECE5",
      color_accent: "#D9A85C",
      color_page_bg: "#F4F7F5",
      color_alt_bg: "#E8EFEA",
      color_card_bg: "#FBFCFB",
      color_footer_bg: "#DCECE5",
      color_heading_text: "#1B3329",
      color_body_text: "#395247",
    },
  },
  {
    name: "Ungu Lavender",
    colors: {
      color_primary: "#685F9E",
      color_primary_dark: "#4B437A",
      color_primary_light: "#E4E1F4",
      color_accent: "#E0AF68",
      color_page_bg: "#F6F5FA",
      color_alt_bg: "#ECEAF4",
      color_card_bg: "#FCFBFE",
      color_footer_bg: "#E4E1F4",
      color_heading_text: "#252140",
      color_body_text: "#454063",
    },
  },
  {
    name: "Terakota",
    colors: {
      color_primary: "#B25B43",
      color_primary_dark: "#853F2D",
      color_primary_light: "#F4E2DC",
      color_accent: "#D4A359",
      color_page_bg: "#FAF6F4",
      color_alt_bg: "#F2EAE6",
      color_card_bg: "#FEFCFB",
      color_footer_bg: "#F4E2DC",
      color_heading_text: "#3B1E17",
      color_body_text: "#5A3C34",
    },
  },
  {
    name: "Abu Netral",
    colors: {
      color_primary: "#4B5B6B",
      color_primary_dark: "#334150",
      color_primary_light: "#E2E8EE",
      color_accent: "#D4A359",
      color_page_bg: "#F5F7F9",
      color_alt_bg: "#EAEFF4",
      color_card_bg: "#FCFDFF",
      color_footer_bg: "#E2E8EE",
      color_heading_text: "#1D2731",
      color_body_text: "#3E4C5A",
    },
  },
  {
    name: "Navy Klasik",
    colors: {
      color_primary: "#2C4C7E",
      color_primary_dark: "#1C345A",
      color_primary_light: "#D6E2F2",
      color_accent: "#E3B873",
      color_page_bg: "#F2F5FA",
      color_alt_bg: "#E5ECF6",
      color_card_bg: "#FAFCFF",
      color_footer_bg: "#D6E2F2",
      color_heading_text: "#15253E",
      color_body_text: "#334766",
    },
  },
];

export function themeToCssVariables(theme: CabinetTheme): Record<string, string> {
  const radiusMap = {
    Tajam: { sm: "4px", md: "6px", lg: "8px", btn: "6px" },
    Sedang: { sm: "6px", md: "12px", lg: "16px", btn: "10px" },
    Membulat: { sm: "10px", md: "16px", lg: "22px", btn: "14px" },
  }[theme.corner_radius] ?? { sm: "6px", md: "12px", lg: "16px", btn: "10px" };

  const fontScale = theme.font_size_scale === "Besar" ? "17.5px" : "16px";
  const fontStack =
    theme.font_family === "Lora"
      ? "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif"
      : `'${theme.font_family}', 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif`;
  const headingStack =
    theme.font_family === "Lora"
      ? "'Lora', Georgia, serif"
      : fontStack;

  return {
    "--vk-primary": theme.color_primary,
    "--vk-primary-dark": theme.color_primary_dark,
    "--vk-primary-light": theme.color_primary_light,
    "--vk-accent": theme.color_accent,
    "--vk-page-bg": theme.color_page_bg,
    "--vk-alt-bg": theme.color_alt_bg,
    "--vk-card-bg": theme.color_card_bg,
    "--vk-footer-bg": theme.color_footer_bg,
    "--vk-heading": theme.color_heading_text,
    "--vk-body": theme.color_body_text,
    "--vk-border": "#D5DFEA",
    "--vk-border-hover": "#B6C6D8",
    "--vk-font-body": fontStack,
    "--vk-font-heading": headingStack,
    "--vk-font-size-base": fontScale,
    "--vk-radius-sm": radiusMap.sm,
    "--vk-radius-md": radiusMap.md,
    "--vk-radius-lg": radiusMap.lg,
    "--vk-radius-btn": radiusMap.btn,
    "--vk-card-shadow":
      theme.card_style === "Bayangan lembut"
        ? "0 4px 16px rgba(31, 51, 71, 0.08)"
        : "0 2px 8px rgba(31, 51, 71, 0.04)",
    "--vk-overlay-opacity": String(theme.overlay_opacity ?? 0.55),
  };
}
