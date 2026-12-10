export type FontFamilyOption =
  | "Poppins"
  | "Inter"
  | "Plus Jakarta Sans"
  | "Nunito"
  | "DM Sans"
  | "Lora";

export type FontSizeScale = "Normal" | "Besar";
export type CornerRadiusOption = "Tajam" | "Sedang" | "Membulat";
export type CardStyleOption = "Bergaris" | "Bayangan lembut";
export type NavbarStyleOption = "Putih solid" | "Warna utama";
export type HeroStyleOption = "Foto penuh dengan overlay" | "Split dua kolom" | "Warna polos";
export type FooterStyleOption = "Terang" | "Gelap";
export type ButtonStyleOption = "Solid" | "Outline";

export interface SectionConfigItem {
  key: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface CabinetTheme {
  kabinet_id?: string;
  preset_name: string;
  color_primary: string;
  color_primary_dark: string;
  color_primary_light: string;
  color_accent: string;
  color_page_bg: string;
  color_alt_bg: string;
  color_card_bg: string;
  color_footer_bg: string;
  color_heading_text: string;
  color_body_text: string;
  font_family: FontFamilyOption;
  font_size_scale: FontSizeScale;
  corner_radius: CornerRadiusOption;
  card_style: CardStyleOption;
  navbar_style: NavbarStyleOption;
  hero_style: HeroStyleOption;
  overlay_opacity: number;
  footer_style: FooterStyleOption;
  button_style: ButtonStyleOption;
  sections_config: SectionConfigItem[];
}

export const DEFAULT_SECTIONS_CONFIG: SectionConfigItem[] = [
  { key: "values", label: "Nilai Pokok", enabled: true, order: 1 },
  { key: "stats", label: "Statistik Kabinet", enabled: true, order: 2 },
  { key: "leaders", label: "Kata Sambutan Pimpinan", enabled: true, order: 3 },
  { key: "proker", label: "Program Kerja Unggulan", enabled: true, order: 4 },
  { key: "galeri", label: "Pratinjau Galeri", enabled: true, order: 5 },
  { key: "aspirasi", label: "Banner Aspirasi", enabled: true, order: 6 },
  { key: "ormawa", label: "Sinergi Ormawa", enabled: true, order: 7 },
];

export const DEFAULT_THEME: CabinetTheme = {
  preset_name: "Biru Lembut",
  color_primary: "#4F7CAC",
  color_primary_dark: "#355C85",
  color_primary_light: "#DCE8F4",
  color_accent: "#E3B873",
  color_page_bg: "#F3F6FA",
  color_alt_bg: "#E8EEF5",
  color_card_bg: "#FBFCFE",
  color_footer_bg: "#DCE8F4",
  color_heading_text: "#1F3347",
  color_body_text: "#3D5166",
  font_family: "Poppins",
  font_size_scale: "Normal",
  corner_radius: "Sedang",
  card_style: "Bergaris",
  navbar_style: "Putih solid",
  hero_style: "Foto penuh dengan overlay",
  overlay_opacity: 0.55,
  footer_style: "Terang",
  button_style: "Solid",
  sections_config: DEFAULT_SECTIONS_CONFIG,
};
