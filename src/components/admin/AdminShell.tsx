"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Info,
  Building2,
  Users,
  Briefcase,
  Image as ImageIcon,
  Menu as MenuIcon,
  Settings,
  Palette,
  Calendar,
  MessageSquareText,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Archive,
  X,
} from "lucide-react";
import { getRoleLabel, type UserProfile } from "@/lib/auth/roles";
import type { PublicKabinet } from "@/lib/seed/vismayakriya-fallback";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserProfile["role"][];
}

const ADMIN_NAV: NavItem[] = [
  {
    label: "Ringkasan",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Kabinet",
    href: "/admin/kabinet",
    icon: Layers,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Tentang & Profil",
    href: "/admin/tentang",
    icon: Info,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Himpunan & UKM",
    href: "/admin/organisasi",
    icon: Layers,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Dinas & Biro",
    href: "/admin/dinas",
    icon: Building2,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Pengurus & Staf",
    href: "/admin/staf",
    icon: Users,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Program Kerja",
    href: "/admin/proker",
    icon: Briefcase,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Galeri",
    href: "/admin/galeri",
    icon: ImageIcon,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Menu Navigasi",
    href: "/admin/menu",
    icon: MenuIcon,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Pengaturan Situs",
    href: "/admin/pengaturan",
    icon: Settings,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Pengaturan Tampilan",
    href: "/admin/tampilan",
    icon: Palette,
    roles: ["SUPER_ADMIN", "EDITOR_KONTEN"],
  },
  {
    label: "Kalender FTI",
    href: "/admin/kalender",
    icon: Calendar,
    roles: ["SUPER_ADMIN", "INTERNAL"],
  },
  {
    label: "Aspirasi Mahasiswa",
    href: "/admin/aspirasi",
    icon: MessageSquareText,
    roles: ["SUPER_ADMIN", "ASPIRASI_VIEWER"],
  },
  {
    label: "Pengguna & Log",
    href: "/admin/pengguna",
    icon: ShieldCheck,
    roles: ["SUPER_ADMIN"],
  },
];

export function AdminShell({
  profile,
  kabinets,
  selectedKabinet,
  isReadOnly,
  children,
}: {
  profile: UserProfile;
  kabinets: PublicKabinet[];
  selectedKabinet: PublicKabinet | null;
  isReadOnly: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const allowedNav = ADMIN_NAV.filter((item) =>
    item.roles.includes(profile.role)
  );

  const handleCabinetSwitch = (kabinetId: string) => {
    document.cookie = `admin_kabinet_id=${kabinetId}; path=/; max-age=2592000; SameSite=Lax`;
    router.refresh();
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[var(--color-page-bg)]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-[var(--color-card-bg)] border-r border-[var(--color-card-border)] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 px-5 border-b border-[var(--color-card-border)] flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[var(--color-heading)]">
              Panel Pengurus
            </p>
            <p className="text-[11px] text-[var(--color-body)]">
              BEM KM FTI UNAND
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--color-body)] hover:bg-[var(--color-page-bg)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {allowedNav.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium transition-colors duration-200",
                  active
                    ? "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                    : "text-[var(--color-body)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-heading)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--color-card-border)] space-y-2">
          <div className="px-2 py-1.5">
            <p className="text-xs font-semibold text-[var(--color-heading)] truncate">
              {profile.full_name}
            </p>
            <p className="text-[11px] text-[var(--color-body)]">
              {getRoleLabel(profile.role)}
            </p>
          </div>
          <Link
            href="/vismayakriya"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[var(--color-body)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-heading)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Lihat Situs Publik
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--color-card-bg)] border-b border-[var(--color-card-border)] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[var(--color-card-border)] text-[var(--color-heading)]"
              aria-label="Buka menu samping"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            {kabinets.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs font-medium text-[var(--color-body)]">
                  Kabinet:
                </span>
                <select
                  value={selectedKabinet?.id ?? ""}
                  onChange={(e) => handleCabinetSwitch(e.target.value)}
                  className="rounded-[var(--radius-btn)] border border-[var(--color-card-border)] bg-[var(--color-page-bg)] px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--color-heading)]"
                  aria-label="Pilih Kabinet"
                >
                  {kabinets.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama} ({k.status})
                    </option>
                  ))}
                </select>
                {selectedKabinet && (
                  <Badge
                    variant={
                      selectedKabinet.status === "Aktif"
                        ? "success"
                        : selectedKabinet.status === "Draft"
                        ? "accent"
                        : "outline"
                    }
                  >
                    {selectedKabinet.status}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </header>

        {isReadOnly && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 text-xs sm:text-sm text-amber-900 flex items-center gap-2">
            <Archive className="h-4 w-4 shrink-0" />
            <span>
              Kabinet <strong>{selectedKabinet?.nama}</strong> berstatus{" "}
              <strong>Arsip</strong> sehingga seluruh kontennya bersifat baca-saja (read-only).
            </span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
