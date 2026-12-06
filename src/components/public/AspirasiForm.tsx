"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { CheckCircle2, Copy, AlertCircle, SearchCheck, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { isValidTurnstileKey } from "@/lib/turnstile";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: { sitekey: string; callback: (token: string) => void }
      ) => void;
    };
  }
}

export function AspirasiForm({ cardStyle }: { cardStyle?: string }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const turnstileEnabled = isValidTurnstileKey(siteKey);
  const turnstileRef = useRef<HTMLDivElement>(null);

  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("Akademik");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [attachment, setAttachment] = useState<File | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!turnstileEnabled || !turnstileRef.current) return;
    const tryRender = () => {
      if (window.turnstile && turnstileRef.current) {
        turnstileRef.current.innerHTML = "";
        window.turnstile.render(turnstileRef.current, {
          sitekey: siteKey,
          callback: (token: string) => setTurnstileToken(token),
        });
      }
    };
    tryRender();
  }, [turnstileEnabled, siteKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("nama", nama);
      fd.append("kategori", kategori);
      fd.append("subjek", subjek);
      fd.append("pesan", pesan);
      fd.append("website", website);
      fd.append("cf-turnstile-response", turnstileToken);
      if (attachment) {
        fd.append("attachment", attachment);
      }

      const res = await fetch("/api/aspirations", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengirim aspirasi.");
        return;
      }

      setTrackingCode(data.tracking_code);
      setNama("");
      setSubjek("");
      setPesan("");
      setAttachment(null);
    } catch {
      setErrorMsg("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!trackingCode) return;
    navigator.clipboard.writeText(trackingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (trackingCode) {
    return (
      <Card cardStyle={cardStyle} className="p-8 text-center space-y-5 max-w-xl mx-auto">
        <div className="mx-auto h-14 w-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[var(--color-heading)]">
            Aspirasi Berhasil Dikirim!
          </h2>
          <p className="text-sm text-[var(--color-body)]">
            Simpan kode pelacakan berikut untuk memantau tindak lanjut dari pengurus BEM KM FTI:
          </p>
        </div>

        <div className="inline-flex items-center gap-3 rounded-xl border border-[var(--color-card-border)] bg-[var(--color-page-bg)] px-5 py-3">
          <span className="font-mono text-lg font-bold tracking-wider text-[var(--color-primary-dark)]">
            {trackingCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg p-1.5 hover:bg-white text-[var(--color-body)] cursor-pointer"
            aria-label="Salin kode pelacakan"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>
        {copied && (
          <p className="text-xs text-emerald-700 font-medium">
            Kode berhasil disalin!
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/layanan/aspirasi/lacak?code=${encodeURIComponent(trackingCode)}`}
            className="btn btn-primary"
          >
            <SearchCheck className="h-4 w-4" />
            <span>Lacak Status Sekarang</span>
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setTrackingCode(null)}
          >
            <span>Kirim Aspirasi Lain</span>
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card cardStyle={cardStyle} className="p-6 sm:p-8 space-y-6">
      {turnstileEnabled && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
          onLoad={() => {
            if (window.turnstile && turnstileRef.current) {
              turnstileRef.current.innerHTML = "";
              window.turnstile.render(turnstileRef.current, {
                sitekey: siteKey,
                callback: (token: string) => setTurnstileToken(token),
              });
            }
          }}
        />
      )}

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Honeypot hidden field */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[var(--color-heading)]">
              Nama Lengkap (Opsional)
            </label>
            <Input
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Kosongkan untuk mengirim sebagai Anonim"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[var(--color-heading)]">
              Kategori Aspirasi
            </label>
            <Select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
            >
              <option value="Akademik">Akademik</option>
              <option value="Fasilitas">Fasilitas</option>
              <option value="UKT & Beasiswa">UKT &amp; Beasiswa</option>
              <option value="Organisasi">Organisasi</option>
              <option value="Lainnya">Lainnya</option>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--color-heading)]">
            Subjek Aspirasi
          </label>
          <Input
            required
            minLength={4}
            value={subjek}
            onChange={(e) => setSubjek(e.target.value)}
            placeholder="Ringkasan topik aspirasi Anda"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--color-heading)]">
            Detail Aspirasi / Masukan
          </label>
          <Textarea
            required
            minLength={10}
            rows={5}
            value={pesan}
            onChange={(e) => setPesan(e.target.value)}
            placeholder="Jelaskan kronologi, kendala, atau saran Anda secara jelas..."
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--color-heading)]">
            Lampiran Bukti Pendukung (Opsional, maks 5 MB)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => setAttachment(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-[var(--color-body)] file:mr-3 file:rounded-lg file:border file:border-[var(--color-card-border)] file:bg-[var(--color-page-bg)] file:px-3 py-1.5 file:text-xs file:font-medium file:text-[var(--color-heading)]"
          />
          <p className="text-xs text-[var(--color-body)]">
            Format didukung: JPG, PNG, WebP, atau PDF. Lampiran hanya dapat dibuka oleh pengurus berwenang.
          </p>
        </div>

        {turnstileEnabled && <div ref={turnstileRef} className="pt-1" />}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/layanan/aspirasi/lacak"
            className="text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
          >
            Sudah punya kode? Lacak Aspirasi →
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            <Send className="h-4 w-4" />
            <span>{loading ? "Mengirim..." : "Kirim Aspirasi"}</span>
          </button>
        </div>
      </form>
    </Card>
  );
}
