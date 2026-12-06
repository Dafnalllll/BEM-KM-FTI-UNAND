"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar, { type CalendarRef } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import listPlugin from "@fullcalendar/react/list";
import classicTheme from "@fullcalendar/react/themes/classic";
import idLocale from "@fullcalendar/react/locales/id";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import "@/styles/vismayakriya/calendar.css";
import {
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  ExternalLink,
  List,
  MapPin,
  X,
} from "lucide-react";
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

type CalendarViewType =
  | "timeGridDay"
  | "timeGridWeek"
  | "dayGridMonth"
  | "listWeek";

const VIEW_TABS: { key: CalendarViewType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "timeGridDay", label: "Hari", icon: Calendar },
  { key: "timeGridWeek", label: "Minggu", icon: Columns3 },
  { key: "dayGridMonth", label: "Bulan", icon: CalendarDays },
  { key: "listWeek", label: "Agenda", icon: List },
];

export function PublicCalendarView({
  events,
  dinas,
  cardStyle,
}: {
  events: PublicEvent[];
  dinas: PublicDinas[];
  cardStyle?: string;
}) {
  const calendarRef = useRef<CalendarRef>(null);
  const [selectedKategori, setSelectedKategori] = useState("ALL");
  const [selectedDinas, setSelectedDinas] = useState("ALL");
  const [activeEvent, setActiveEvent] = useState<PublicEvent | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [currentView, setCurrentView] = useState<CalendarViewType>("dayGridMonth");
  const [currentTitle, setCurrentTitle] = useState("Kalender FTI");

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    if (mobile) {
      setCurrentView("listWeek");
    }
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

  const handlePrev = () => {
    const api = calendarRef.current?.getApi();
    api?.prev();
  };

  const handleNext = () => {
    const api = calendarRef.current?.getApi();
    api?.next();
  };

  const handleToday = () => {
    const api = calendarRef.current?.getApi();
    api?.today();
  };

  const handleChangeView = (view: CalendarViewType) => {
    const api = calendarRef.current?.getApi();
    api?.changeView(view);
    setCurrentView(view);
  };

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
    <div className="space-y-6 max-w-5xl mx-auto">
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

      {/* FullCalendar Card */}
      <div className="vk-calendar-shell">
        <div className="vk-calendar-outer">
          <div className="vk-calendar-card overflow-x-auto">
            {/* Toolbar Kustom */}
            <div className="vk-cal-toolbar">
              <div className="vk-cal-nav-group">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="vk-cal-nav-btn"
                  aria-label="Periode Sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="vk-cal-nav-btn"
                  aria-label="Periode Berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToday}
                  className="vk-cal-nav-btn"
                >
                  Hari ini
                </button>
              </div>

              <h2 className="vk-cal-title">{currentTitle}</h2>

              <div className="vk-cal-view-group" role="tablist" aria-label="Tampilan Kalender">
                {VIEW_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = currentView === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleChangeView(tab.key)}
                      className={`vk-cal-view-btn ${active ? "active" : ""}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <FullCalendar
              ref={calendarRef}
              key={isMobile ? "mobile-list" : "desktop-month"}
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, classicTheme]}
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
              headerToolbar={false}
              datesSet={(info) => {
                setCurrentTitle(info.view.title);
                setCurrentView(info.view.type as CalendarViewType);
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
