"use client";

import React, { useEffect, useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import listPlugin from "@fullcalendar/react/list";
import idLocale from "@fullcalendar/react/locales/id";
import "@/styles/vismayakriya/calendar.css";
import { Calendar, Download, ExternalLink, MapPin, X } from "lucide-react";
import type { PublicDinas, PublicEvent } from "@/lib/seed/vismayakriya-fallback";
import {
  EVENT_CATEGORY_COLORS,
  buildGoogleCalendarUrl,
  buildIcsContent,
  type EventCategory,
} from "@/lib/calendar/utils";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function PublicCalendarView({
  events,
  dinas,
  cardStyle,
}: {
  events: PublicEvent[];
  dinas: PublicDinas[];
  cardStyle?: string;
}) {
  const [selectedKategori, setSelectedKategori] = useState("ALL");
  const [selectedDinas, setSelectedDinas] = useState("ALL");
  const [activeEvent, setActiveEvent] = useState<PublicEvent | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  const dinasMap = useMemo(
    () => new Map(dinas.map((d) => [d.id, `${d.jenis} ${d.nama_singkat}`])),
    [dinas]
  );

  const filtered = useMemo(() => {
    return events.filter((e) => {
      const okKat =
        selectedKategori === "ALL" || e.kategori === selectedKategori;
      const okDinas =
        selectedDinas === "ALL" || e.dinas_id === selectedDinas;
      return okKat && okDinas;
    });
  }, [events, selectedKategori, selectedDinas]);

  const calendarEvents = useMemo(
    () =>
      filtered.map((e) => {
        const colors =
          EVENT_CATEGORY_COLORS[e.kategori] ?? EVENT_CATEGORY_COLORS.Lainnya;
        return {
          id: e.id,
          title: e.judul,
          start: e.mulai,
          end: e.selesai,
          backgroundColor: colors.bg,
          borderColor: colors.border,
          textColor: colors.text,
          extendedProps: e,
        };
      }),
    [filtered]
  );

  const handleDownloadIcs = (ev: PublicEvent) => {
    const ics = buildIcsContent(ev);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.judul.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filters & Legend */}
      <Card cardStyle={cardStyle} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            value={selectedKategori}
            onChange={(e) => setSelectedKategori(e.target.value)}
            aria-label="Filter Kategori Kegiatan"
          >
            <option value="ALL">Semua Kategori</option>
            {Object.keys(EVENT_CATEGORY_COLORS).map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </Select>

          <Select
            value={selectedDinas}
            onChange={(e) => setSelectedDinas(e.target.value)}
            aria-label="Filter Dinas Penyelenggara"
          >
            <option value="ALL">Semua Penyelenggara</option>
            {dinas.map((d) => (
              <option key={d.id} value={d.id}>
                {d.jenis} {d.nama_singkat}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {(Object.keys(EVENT_CATEGORY_COLORS) as EventCategory[]).map((kat) => (
            <span
              key={kat}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
              style={{ backgroundColor: EVENT_CATEGORY_COLORS[kat].bg }}
            >
              {kat}
            </span>
          ))}
        </div>
      </Card>

      {/* FullCalendar */}
      <div className="vk-calendar-shell">
        <div className="vk-calendar-card overflow-x-auto">
          <FullCalendar
            key={isMobile ? "mobile-list" : "desktop-month"}
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
            initialView={isMobile ? "listWeek" : "dayGridMonth"}
            locale={idLocale}
            firstDay={0}
            dayMaxEvents={3}
            moreLinkText={(n) => `+${n} lebih`}
            todayText="Hari ini"
            dayText="Hari"
            weekTextLong="Minggu"
            monthText="Bulan"
            listText="Agenda"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "timeGridDay,timeGridWeek,dayGridMonth,listWeek",
            }}
            events={calendarEvents}
            eventClick={(info) => {
              const ev = info.event.extendedProps as PublicEvent;
              setActiveEvent(ev);
            }}
            height="auto"
          />
        </div>
      </div>

      {/* Event Detail Modal */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setActiveEvent(null)}
        >
          <Card
            className="w-full max-w-lg space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <Badge>{activeEvent.kategori}</Badge>
                <h2 className="text-xl font-bold text-[var(--color-heading)]">
                  {activeEvent.judul}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--color-page-bg)] cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm text-[var(--color-body)]">
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                <span>
                  {new Date(activeEvent.mulai).toLocaleString("id-ID", {
                    dateStyle: "full",
                    timeStyle: "short",
                  })}{" "}
                  —{" "}
                  {new Date(activeEvent.selesai).toLocaleTimeString("id-ID", {
                    timeStyle: "short",
                  })}
                </span>
              </p>
              {activeEvent.lokasi && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                  <span>{activeEvent.lokasi}</span>
                </p>
              )}
              {activeEvent.dinas_id && (
                <p className="text-xs">
                  Penyelenggara:{" "}
                  <strong>
                    {dinasMap.get(activeEvent.dinas_id) ??
                      activeEvent.dinas_nama ??
                      "BEM KM FTI"}
                  </strong>
                </p>
              )}
            </div>

            {activeEvent.deskripsi && (
              <p className="text-sm text-[var(--color-body)] leading-relaxed border-t border-[var(--color-card-border)] pt-3">
                {activeEvent.deskripsi}
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={buildGoogleCalendarUrl(activeEvent)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Tambah ke Google Calendar</span>
              </a>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleDownloadIcs(activeEvent)}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Unduh .ics</span>
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
