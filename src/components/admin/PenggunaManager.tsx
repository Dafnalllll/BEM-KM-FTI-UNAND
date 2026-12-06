"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Shield } from "lucide-react";
import { getRoleLabel, type UserProfile, type UserRole } from "@/lib/auth/roles";
import type { PublicDinas } from "@/lib/seed/vismayakriya-fallback";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AuditRow {
  id: string;
  action: string;
  target_type: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
}

export function PenggunaManager({
  users,
  dinasList,
  auditLogs,
}: {
  users: UserProfile[];
  dinasList: PublicDinas[];
  auditLogs: AuditRow[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("EDITOR_KONTEN");
  const [dinasId, setDinasId] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          full_name: fullName,
          password,
          role,
          dinas_id: dinasId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Gagal membuat akun.");
        return;
      }
      setShowCreate(false);
      setEmail("");
      setFullName("");
      setPassword("");
      setMsg("Akun pengurus berhasil dibuat. Pengguna wajib mengganti sandi saat login pertama.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: UserProfile) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-heading)]">
            Pengguna &amp; Log Keamanan
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Kelola akun pengurus BEM KM FTI dan pantau aktivitas sensitif.
          </p>
        </div>
        <Button onClick={() => setShowCreate((prev) => !prev)}>
          <UserPlus className="h-4 w-4" />
          Buat Akun Pengurus
        </Button>
      </div>

      {msg && (
        <div className="rounded-lg border border-[var(--color-card-border)] bg-[var(--color-primary-light)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
          {msg}
        </div>
      )}

      {showCreate && (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">Tambah Akun Pengurus Baru</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">Nama Lengkap</label>
                <Input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Kata Sandi Sementara</label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Peran (Role)</label>
                <Select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="EDITOR_KONTEN">Editor Konten</option>
                  <option value="ASPIRASI_VIEWER">Pengelola Aspirasi</option>
                  <option value="INTERNAL">Pengurus Internal (Kalender)</option>
                </Select>
              </div>
              {role === "INTERNAL" && (
                <div className="space-y-1 md:col-span-2">
                  <label className="text-sm font-medium">
                    Dinas Terkait (Untuk Hak Akses Kalender)
                  </label>
                  <Select
                    value={dinasId}
                    onChange={(e) => setDinasId(e.target.value)}
                  >
                    <option value="">Pilih Dinas/Biro</option>
                    {dinasList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.jenis} {d.nama_singkat}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Membuat..." : "Buat Akun"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreate(false)}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((u) => (
          <Card key={u.id} className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge>{getRoleLabel(u.role)}</Badge>
                <Badge variant={u.is_active ? "success" : "danger"}>
                  {u.is_active ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <h3 className="font-semibold text-sm text-[var(--color-heading)]">
                {u.full_name}
              </h3>
              <p className="text-xs text-[var(--color-body)]">{u.email}</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toggleActive(u)}
            >
              {u.is_active ? "Nonaktifkan" : "Aktifkan"}
            </Button>
          </Card>
        ))}
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[var(--color-primary)]" />
          <h2 className="font-semibold text-[var(--color-heading)]">
            Audit Log Terbaru
          </h2>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[var(--color-body)]">Belum ada catatan log.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-card-border)] pb-2 last:border-b-0"
              >
                <div>
                  <span className="font-semibold text-[var(--color-heading)]">
                    {log.action}
                  </span>{" "}
                  <span className="text-[var(--color-body)]">
                    {log.target_type ? `(${log.target_type})` : ""}
                  </span>
                </div>
                <span className="text-[var(--color-body)]">
                  {new Date(log.created_at).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
