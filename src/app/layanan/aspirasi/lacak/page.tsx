"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TrackedAspirasi {
  tracking_code: string;
  kategori: string;
  subjek: string;
  status: string;
  public_reply: string;
  created_at: string;
  updated_at: string;
}

export default function LacakAspirasiPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedAspirasi | null>(null);

  const performLookup = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const res = await fetch(
        `/api/aspirations/track?code=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Kode aspirasi tidak ditemukan.");
        return;
      }
      setResult(data.aspiration);
    } catch {
      setErrorMsg("Gagal memeriksa status aspirasi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("code");
    if (initial) {
      setCode(initial);
      performLookup(initial);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(code);
  };

  return (
    <div className="min-h-screen bg-[var(--color-page-bg)] py-14 px-4">
      <div className="mx-auto max-w-xl space-y-6">
        <Link
          href="/layanan/aspirasi"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Formulir Aspirasi
        </Link>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-[var(--color-heading)]">
              Lacak Status Aspirasi
            </h1>
            <p className="text-sm text-[var(--color-body)]">
              Masukkan kode pelacakan yang Anda terima saat mengirim aspirasi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Contoh: ASP-2026-A1B2C3"
              className="font-mono"
            />
            <Button type="submit" disabled={loading}>
              <Search className="h-4 w-4" />
              {loading ? "Mencari..." : "Lacak"}
            </Button>
          </form>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs sm:text-sm text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result && (
            <div className="rounded-xl border border-[var(--color-card-border)] bg-[var(--color-page-bg)] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-[var(--color-primary-dark)]">
                  {result.tracking_code}
                </span>
                <Badge
                  variant={
                    result.status === "Selesai"
                      ? "success"
                      : result.status === "Ditolak"
                      ? "danger"
                      : "accent"
                  }
                >
                  {result.status}
                </Badge>
              </div>

              <div>
                <p className="text-xs text-[var(--color-body)]">
                  Kategori: {result.kategori}
                </p>
                <h2 className="text-base font-semibold text-[var(--color-heading)] mt-1">
                  {result.subjek}
                </h2>
              </div>

              <div className="border-t border-[var(--color-card-border)] pt-3">
                <p className="text-xs font-semibold text-[var(--color-heading)] mb-1">
                  Tanggapan Pengurus:
                </p>
                <p className="text-sm text-[var(--color-body)] leading-relaxed">
                  {result.public_reply ||
                    "Belum ada tanggapan resmi. Aspirasi Anda sedang dalam peninjauan."}
                </p>
              </div>

              <p className="text-[11px] text-[var(--color-body)]">
                Terakhir diperbarui:{" "}
                {new Date(result.updated_at).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
