export type EventCategory =
  | "Akademik"
  | "Kegiatan BEM"
  | "Himpunan/UKM"
  | "Libur"
  | "Lainnya";

export const EVENT_CATEGORY_COLORS: Record<
  EventCategory,
  { bg: string; border: string; text: string }
> = {
  Akademik: { bg: "#355C85", border: "#1F3347", text: "#FFFFFF" },
  "Kegiatan BEM": { bg: "#4F7CAC", border: "#355C85", text: "#FFFFFF" },
  "Himpunan/UKM": { bg: "#2E7D5B", border: "#1E563E", text: "#FFFFFF" },
  Libur: { bg: "#B45309", border: "#78350F", text: "#FFFFFF" },
  Lainnya: { bg: "#52606D", border: "#323F4B", text: "#FFFFFF" },
};

export interface CalendarEventLike {
  id?: string;
  judul: string;
  deskripsi?: string;
  mulai: string;
  selesai: string;
  lokasi?: string;
  kategori: EventCategory;
  link?: string;
  visibility?: "Publik" | "Internal";
  status?: "Draft" | "Published";
}

function toUtcCompact(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function buildGoogleCalendarUrl(ev: CalendarEventLike): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.judul,
    dates: `${toUtcCompact(ev.mulai)}/${toUtcCompact(ev.selesai)}`,
    details: ev.deskripsi || "",
    location: ev.lokasi || "",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(ev: CalendarEventLike): string {
  const escapeIcs = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BEM KM FTI UNAND//Kalender FTI//ID",
    "BEGIN:VEVENT",
    `UID:${ev.id || Date.now()}@bemftiunand.com`,
    `DTSTAMP:${toUtcCompact(new Date().toISOString())}`,
    `DTSTART:${toUtcCompact(ev.mulai)}`,
    `DTEND:${toUtcCompact(ev.selesai)}`,
    `SUMMARY:${escapeIcs(ev.judul)}`,
    `DESCRIPTION:${escapeIcs(ev.deskripsi || "")}`,
    `LOCATION:${escapeIcs(ev.lokasi || "")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function findScheduleConflicts<T extends CalendarEventLike>(
  candidate: { id?: string; mulai: string; selesai: string },
  existing: T[]
): T[] {
  const startA = new Date(candidate.mulai).getTime();
  const endA = new Date(candidate.selesai).getTime();
  if (Number.isNaN(startA) || Number.isNaN(endA)) return [];

  return existing.filter((ev) => {
    if (candidate.id && ev.id === candidate.id) return false;
    const startB = new Date(ev.mulai).getTime();
    const endB = new Date(ev.selesai).getTime();
    return startA < endB && endA > startB;
  });
}

export function filterPublicSafeEvents<T extends CalendarEventLike>(
  events: T[]
): T[] {
  return events.filter(
    (e) => e.visibility === "Publik" && e.status === "Published"
  );
}
