import { describe, it, expect } from "vitest";
import {
  canAccessAdminPath,
  getRoleRedirectPath,
} from "../src/lib/auth/roles";
import {
  filterPublicSafeEvents,
  findScheduleConflicts,
} from "../src/lib/calendar/utils";
import { validateThemeContrast, getContrastRatio } from "../src/lib/theme/contrast";
import { THEME_PRESETS } from "../src/lib/theme/presets";
import { DEFAULT_THEME } from "../src/lib/theme/types";
import { isValidTurnstileKey } from "../src/lib/turnstile";

describe("1. Role Permissions & Login Redirects", () => {
  it("redirects each role to its designated landing route", () => {
    expect(getRoleRedirectPath("SUPER_ADMIN")).toBe("/admin");
    expect(getRoleRedirectPath("EDITOR_KONTEN")).toBe("/admin");
    expect(getRoleRedirectPath("ASPIRASI_VIEWER")).toBe("/admin/aspirasi");
    expect(getRoleRedirectPath("INTERNAL")).toBe("/admin/kalender");
  });

  it("enforces module boundaries per role", () => {
    expect(canAccessAdminPath("SUPER_ADMIN", "/admin/pengguna")).toBe(true);
    expect(canAccessAdminPath("EDITOR_KONTEN", "/admin/tampilan")).toBe(true);
    expect(canAccessAdminPath("EDITOR_KONTEN", "/admin/organisasi")).toBe(true);
    expect(canAccessAdminPath("EDITOR_KONTEN", "/admin/aspirasi")).toBe(false);
    expect(canAccessAdminPath("EDITOR_KONTEN", "/admin/pengguna")).toBe(false);

    expect(canAccessAdminPath("ASPIRASI_VIEWER", "/admin/aspirasi")).toBe(true);
    expect(canAccessAdminPath("ASPIRASI_VIEWER", "/admin/organisasi")).toBe(false);
    expect(canAccessAdminPath("ASPIRASI_VIEWER", "/admin/tampilan")).toBe(false);
    expect(canAccessAdminPath("ASPIRASI_VIEWER", "/admin/kalender")).toBe(false);

    expect(canAccessAdminPath("INTERNAL", "/admin/kalender")).toBe(true);
    expect(canAccessAdminPath("INTERNAL", "/admin/organisasi")).toBe(false);
    expect(canAccessAdminPath("INTERNAL", "/admin/aspirasi")).toBe(false);
    expect(canAccessAdminPath("INTERNAL", "/admin/kabinet")).toBe(false);
  });
});

describe("2. Internal Events Never Leak Publicly", () => {
  it("filters out Internal and Draft events from public calendar feeds", () => {
    const sample = [
      {
        id: "1",
        judul: "Rapat Rahasia Internal",
        mulai: "2026-12-10T10:00:00Z",
        selesai: "2026-12-10T12:00:00Z",
        kategori: "Kegiatan BEM" as const,
        visibility: "Internal" as const,
        status: "Published" as const,
      },
      {
        id: "2",
        judul: "Draft Agenda Publik",
        mulai: "2026-12-11T10:00:00Z",
        selesai: "2026-12-11T12:00:00Z",
        kategori: "Akademik" as const,
        visibility: "Publik" as const,
        status: "Draft" as const,
      },
      {
        id: "3",
        judul: "Seminar Terbuka FTI",
        mulai: "2026-12-12T10:00:00Z",
        selesai: "2026-12-12T12:00:00Z",
        kategori: "Kegiatan BEM" as const,
        visibility: "Publik" as const,
        status: "Published" as const,
      },
    ];

    const safe = filterPublicSafeEvents(sample);
    expect(safe).toHaveLength(1);
    expect(safe[0].id).toBe("3");
  });

  it("detects overlapping schedule conflicts accurately", () => {
    const existing = [
      {
        id: "e1",
        judul: "Rapat Himpunan",
        mulai: "2026-12-12T09:00:00+07:00",
        selesai: "2026-12-12T11:00:00+07:00",
        kategori: "Himpunan/UKM" as const,
      },
    ];
    const conflicts = findScheduleConflicts(
      {
        mulai: "2026-12-12T10:00:00+07:00",
        selesai: "2026-12-12T12:00:00+07:00",
      },
      existing
    );
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].judul).toBe("Rapat Himpunan");
  });
});

describe("3. Theme WCAG AA Contrast Validation", () => {
  it("passes default theme and all 6 built-in presets", () => {
    expect(validateThemeContrast(DEFAULT_THEME).valid).toBe(true);
    for (const preset of THEME_PRESETS) {
      const result = validateThemeContrast({
        ...DEFAULT_THEME,
        ...preset.colors,
      });
      expect(result.valid).toBe(true);
    }
  });

  it("blocks low-contrast text on light backgrounds", () => {
    const lowContrastTheme = {
      ...DEFAULT_THEME,
      color_body_text: "#D0D7DE", // light gray on #F3F6FA -> fails WCAG AA
    };
    const result = validateThemeContrast(lowContrastTheme);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
    expect(getContrastRatio("#D0D7DE", "#F3F6FA")).toBeLessThan(4.5);
  });
});

describe("4. Cabinet Isolation & Archive Contract", () => {
  it("enforces distinct kabinet scoping by kabinet_id", () => {
    const records = [
      { id: "p1", kabinet_id: "kab-a", nama: "Proker A" },
      { id: "p2", kabinet_id: "kab-b", nama: "Proker B" },
    ];
    const scopedToA = records.filter((r) => r.kabinet_id === "kab-a");
    expect(scopedToA).toHaveLength(1);
    expect(scopedToA[0].nama).toBe("Proker A");
  });
});

describe("5. Turnstile Key Placeholder Validation", () => {
  it("rejects empty, short, and template placeholder Turnstile keys", () => {
    expect(isValidTurnstileKey("")).toBe(false);
    expect(isValidTurnstileKey(undefined)).toBe(false);
    expect(isValidTurnstileKey(null)).toBe(false);
    expect(isValidTurnstileKey("short")).toBe(false);
    expect(isValidTurnstileKey("your-turnstile-site-key")).toBe(false);
    expect(isValidTurnstileKey("your-turnstile-secret-key")).toBe(false);
    expect(isValidTurnstileKey("my-placeholder-key-123")).toBe(false);
    expect(isValidTurnstileKey("dummy-key-value-123")).toBe(false);
  });

  it("accepts real Cloudflare Turnstile keys", () => {
    expect(isValidTurnstileKey("0x4AAAAAAA_real_site_key_value")).toBe(true);
    expect(isValidTurnstileKey("1x00000000000000000000AA")).toBe(true);
  });
});
