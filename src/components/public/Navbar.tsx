"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Lock,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  Calendar,
  MessageSquarePlus,
} from "lucide-react";
import type { PublicMenuItem, PublicSiteSettings, PublicKabinet } from "@/lib/seed/vismayakriya-fallback";
import type { UserProfile } from "@/lib/auth/roles";
import { getRoleRedirectPath } from "@/lib/auth/roles";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface NavbarProps {
  settings: PublicSiteSettings;
  kabinet: PublicKabinet;
  menuItems: PublicMenuItem[];
  navbarStyle?: string;
  user: UserProfile | null;
}

export function Navbar({
  settings,
  kabinet,
  menuItems,
  navbarStyle = "Putih solid",
  user,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [layananOpen, setLayananOpen] = useState(false);
  const [mobileLayananOpen, setMobileLayananOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isPrimaryNav = navbarStyle === "Warna utama";

  const topItems = menuItems.filter((m) => !m.parent_id && m.is_visible);
  const getChildren = (parentId: string) =>
    menuItems.filter((m) => m.parent_id === parentId && m.is_visible);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLayananOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLayananOpen(false);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLayananOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    setUserMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const isItemActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/layanan") return pathname.startsWith("/layanan");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-200",
        isPrimaryNav
          ? "bg-[var(--color-primary)] border-[var(--color-primary-dark)] text-white"
          : "bg-[var(--color-card-bg)]/95 backdrop-blur-xs border-[var(--color-card-border)] text-[var(--color-heading)]"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          {settings.logo_url && (
            <Image
              src={settings.logo_url}
              alt={settings.nama_organisasi}
              width={36}
              height={36}
              className="h-9 w-9 object-contain rounded-md"
            />
          )}
          <div className="leading-tight">
            <span
              className={cn(
                "block text-sm font-bold tracking-tight",
                isPrimaryNav ? "text-white" : "text-[var(--color-heading)]"
              )}
            >
              {settings.nama_organisasi}
            </span>
            <span
              className={cn(
                "block text-[11px]",
                isPrimaryNav ? "text-white/80" : "text-[var(--color-body)]"
              )}
            >
              {kabinet.nama}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi Utama">
          {topItems.map((item) => {
            const children = getChildren(item.id);
            const active = isItemActive(item.href);

            if (children.length > 0) {
              return (
                <div
                  key={item.id}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setLayananOpen(true)}
                  onMouseLeave={() => setLayananOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setLayananOpen((prev) => !prev)}
                    aria-expanded={layananOpen}
                    aria-haspopup="menu"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium transition-colors duration-200 cursor-pointer",
                      active
                        ? isPrimaryNav
                          ? "bg-white/15 text-white"
                          : "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                        : isPrimaryNav
                        ? "text-white/90 hover:bg-white/10 hover:text-white"
                        : "text-[var(--color-body)] hover:bg-[var(--color-primary-light)]/60 hover:text-[var(--color-heading)]"
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        layananOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {layananOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full pt-1.5 w-60 z-50"
                    >
                      <div className="cms-card p-1.5 shadow-lg">
                        {children.map((sub) => (
                          <Link
                            key={sub.id}
                            href={sub.href}
                            role="menuitem"
                            className={cn(
                              "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors duration-200",
                              pathname === sub.href
                                ? "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] font-medium"
                                : "text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
                            )}
                          >
                            {sub.href.includes("kalender") ? (
                              <Calendar className="h-4 w-4 text-[var(--color-primary)]" />
                            ) : (
                              <MessageSquarePlus className="h-4 w-4 text-[var(--color-primary)]" />
                            )}
                            <span>{sub.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium transition-colors duration-200",
                  active
                    ? isPrimaryNav
                      ? "bg-white/15 text-white"
                      : "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                    : isPrimaryNav
                    ? "text-white/90 hover:bg-white/10 hover:text-white"
                    : "text-[var(--color-body)] hover:bg-[var(--color-primary-light)]/60 hover:text-[var(--color-heading)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            href="/layanan/aspirasi"
            className={cn(
              "inline-flex items-center justify-center rounded-[var(--radius-btn)] px-4 py-2 text-sm font-medium transition-colors duration-200",
              isPrimaryNav
                ? "bg-white text-[var(--color-primary-dark)] hover:bg-white/90"
                : "cms-btn-primary"
            )}
          >
            Sampaikan Aspirasi
          </Link>

          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border px-3 py-2 text-sm font-medium transition-colors duration-200 cursor-pointer",
                  isPrimaryNav
                    ? "border-white/40 text-white hover:bg-white/10"
                    : "border-[var(--color-card-border)] text-[var(--color-heading)] hover:bg-[var(--color-primary-light)]/50"
                )}
              >
                <span className="max-w-[120px] truncate">{user.full_name}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-48 z-50 cms-card p-1.5 shadow-lg">
                  <Link
                    href={getRoleRedirectPath(user.role)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[var(--color-primary)]" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                isPrimaryNav
                  ? "border-white/40 text-white hover:bg-white/10"
                  : "border-[var(--color-card-border)] text-[var(--color-body)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:bg-[var(--color-primary-light)]/40"
              )}
            >
              <Lock className="h-3.5 w-3.5" />
              Login Pengurus
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          className={cn(
            "lg:hidden rounded-lg p-2 transition-colors duration-200 cursor-pointer",
            isPrimaryNav
              ? "text-white hover:bg-white/10"
              : "text-[var(--color-heading)] hover:bg-[var(--color-primary-light)]/50"
          )}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--color-card-border)] bg-[var(--color-card-bg)] text-[var(--color-heading)] px-4 py-4 space-y-1.5">
          {topItems.map((item) => {
            const children = getChildren(item.id);
            const active = isItemActive(item.href);

            if (children.length > 0) {
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setMobileLayananOpen((prev) => !prev)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
                      active
                        ? "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                        : "text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        mobileLayananOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {mobileLayananOpen && (
                    <div className="pl-4 space-y-1 border-l-2 border-[var(--color-primary-light)] ml-3">
                      {children.map((sub) => (
                        <Link
                          key={sub.id}
                          href={sub.href}
                          className="block rounded-lg px-3 py-2 text-sm text-[var(--color-body)] hover:bg-[var(--color-page-bg)] hover:text-[var(--color-heading)]"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "block rounded-lg px-3 py-2.5 text-sm font-medium",
                  active
                    ? "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                    : "text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-[var(--color-card-border)] flex flex-col gap-2">
            <Link
              href="/layanan/aspirasi"
              className="cms-btn-primary w-full py-2.5 text-center text-sm font-medium"
            >
              Sampaikan Aspirasi
            </Link>
            {user ? (
              <>
                <Link
                  href={getRoleRedirectPath(user.role)}
                  className="cms-btn-outline w-full py-2.5 text-center text-sm font-medium inline-flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-[var(--radius-btn)] border border-red-200 py-2.5 text-center text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Keluar
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="cms-btn-outline w-full py-2.5 text-center text-sm font-medium inline-flex items-center justify-center gap-2"
              >
                <Lock className="h-4 w-4" />
                Login Pengurus
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
