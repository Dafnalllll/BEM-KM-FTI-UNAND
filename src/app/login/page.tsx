"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getRoleRedirectPath, type UserRole } from "@/lib/auth/roles";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (lockedUntil && Date.now() < lockedUntil) {
      const sisa = Math.ceil((lockedUntil - Date.now()) / 1000);
      setErrorMsg(`Terlalu banyak percobaan gagal. Coba lagi dalam ${sisa} detik.`);
      return;
    }

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Koneksi Supabase belum dikonfigurasi pada environment (.env.local)."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setLockedUntil(Date.now() + 30_000);
          setErrorMsg(
            "Terlalu banyak percobaan masuk yang gagal. Tunggu 30 detik sebelum mencoba lagi."
          );
        } else {
          setErrorMsg("Email atau kata sandi salah. Periksa kembali kredensial Anda.");
        }
        return;
      }

      const { data: profile, error: profError } = await supabase
        .from("profiles")
        .select("role, must_change_password, is_active")
        .eq("id", data.user.id)
        .single();

      if (profError || !profile || !profile.is_active) {
        await supabase.auth.signOut();
        setErrorMsg("Akun pengurus tidak ditemukan atau dinonaktifkan oleh admin.");
        return;
      }

      await fetch("/api/auth/audit-login", { method: "POST" }).catch(() => {});

      if (profile.must_change_password) {
        router.push("/ganti-password");
        router.refresh();
        return;
      }

      const target = getRoleRedirectPath(profile.role as UserRole);
      router.push(target);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured()) {
      setErrorMsg("Koneksi Supabase belum dikonfigurasi.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/ganti-password`,
      });
      if (error) {
        setErrorMsg("Gagal mengirim tautan atur ulang kata sandi. Pastikan email valid.");
      } else {
        setSuccessMsg(
          "Tautan atur ulang kata sandi telah dikirim jika email terdaftar."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-[var(--color-page-bg)]">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/vismayakriya"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <Card className="p-7 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] flex items-center justify-center">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-[var(--color-heading)]">
              {mode === "login" ? "Login Pengurus" : "Lupa Kata Sandi"}
            </h1>
            <p className="text-xs text-[var(--color-body)]">
              Khusus pengurus BEM KM FTI. Akun dibuat oleh admin.
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[var(--color-heading)]">
                  Email Pengurus
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-body)]" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@fti.unand.ac.id"
                    className="pl-10"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-[var(--color-heading)]">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("reset");
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs font-medium text-[var(--color-primary-dark)] hover:underline cursor-pointer"
                  >
                    Lupa password?
                  </button>
                </div>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full py-2.5">
                {loading ? "Memproses..." : "Masuk ke Dashboard"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[var(--color-heading)]">
                  Email Terdaftar
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@fti.unand.ac.id"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full py-2.5">
                {loading ? "Mengirim..." : "Kirim Tautan Reset"}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full text-center text-xs font-medium text-[var(--color-primary-dark)] hover:underline cursor-pointer"
              >
                Kembali ke form login
              </button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
