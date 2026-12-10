"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Lock,
  LayoutDashboard,
  LogOut,
  Calendar,
  MessageSquarePlus,
} from "lucide-react";
import type {
  PublicDinas,
  PublicSiteSettings,
  PublicKabinet,
} from "@/lib/seed/vismayakriya-fallback";
import type { UserProfile } from "@/lib/auth/roles";
import { getRoleRedirectPath } from "@/lib/auth/roles";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface NavbarProps {
  settings: PublicSiteSettings;
  kabinet: PublicKabinet;
  dinas: PublicDinas[];
  navbarStyle?: string;
  user: UserProfile | null;
}

export function Navbar({
  settings,
  kabinet,
  dinas,
  navbarStyle = "Putih solid",
  user,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileTentangOpen, setMobileTentangOpen] = useState(false);
  const [mobileDinasOpen, setMobileDinasOpen] = useState(false);
  const [mobileLayananOpen, setMobileLayananOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isPrimaryNav = navbarStyle === "Warna utama";
  const shortCabinet = kabinet.nama.replace(/^Kabinet\s+/i, "");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUserMenuOpen(false);
        setDrawerOpen(false);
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
    setDrawerOpen(false);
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

  const isActive = (href: string) => {
    if (href === "/vismayakriya") return pathname === "/vismayakriya";
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <nav
        className={`navbar ${isScrolled ? "scrolled" : "transparent"}`}
        id="main-navbar"
        style={{
          backgroundColor: isPrimaryNav ? "var(--vk-soft-blue)" : undefined,
          color: isPrimaryNav ? "#FFFFFF" : undefined,
        }}
      >
        <div className="container navbar-container">
          {/* Brand */}
          <Link href="/vismayakriya" className="navbar-brand">
            {(kabinet.logo_url || settings.logo_url) && (
              <div className="navbar-logo-wrap">
                <img
                  src={kabinet.logo_url || settings.logo_url}
                  alt={kabinet.nama}
                  className="navbar-logo"
                />
              </div>
            )}
            <div className="navbar-brand-text">
              <span
                className="brand-title"
                style={isPrimaryNav ? { color: "#FFFFFF" } : undefined}
              >
                BEM KM FTI
              </span>
              <span
                className="brand-subtitle"
                style={isPrimaryNav ? { color: "rgba(255,255,255,0.85)" } : undefined}
              >
                {shortCabinet}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="navbar-nav">
            <Link
              href="/vismayakriya"
              className={`nav-link ${isActive("/vismayakriya") ? "active" : ""}`}
            >
              Beranda
            </Link>

            {/* Dropdown Tentang */}
            <div className="nav-dropdown">
              <Link
                href="/tentang"
                className={`nav-link dropdown-toggle ${isActive("/tentang") ? "active" : ""}`}
              >
                <span>Tentang</span>
                <ChevronDown size={14} />
              </Link>
              <div className="dropdown-menu dropdown-menu-narrow">
                <Link href="/tentang" className="dropdown-item">
                  <div className="dropdown-item-meta">
                    <span
                      className="dropdown-item-name"
                      style={{ color: "var(--vk-navy)", fontWeight: 600 }}
                    >
                      Profil Kabinet
                    </span>
                  </div>
                </Link>
                <Link href="/tentang#ormawa-fti" className="dropdown-item">
                  <div className="dropdown-item-meta">
                    <span
                      className="dropdown-item-name"
                      style={{ color: "var(--vk-navy)", fontWeight: 600 }}
                    >
                      Himpunan &amp; UKM
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Dropdown Dinas & Biro (2-column white panel) */}
            <div className="nav-dropdown">
              <Link
                href="/dinas"
                className={`nav-link dropdown-toggle ${isActive("/dinas") ? "active" : ""}`}
              >
                <span>Dinas &amp; Biro</span>
                <ChevronDown size={14} />
              </Link>
              <div className="dropdown-menu">
                {dinas.map((d) => (
                  <Link
                    key={d.id}
                    href={`/dinas/${d.slug}`}
                    className="dropdown-item"
                  >
                    {d.ikon_url && (
                      <img src={d.ikon_url} alt={d.nama_singkat} loading="lazy" />
                    )}
                    <div className="dropdown-item-meta">
                      <span className="dropdown-item-name">{d.nama_singkat}</span>
                      <span className="dropdown-item-desc">
                        {d.jenis} {d.nama_singkat}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/program-kerja"
              className={`nav-link ${isActive("/program-kerja") ? "active" : ""}`}
            >
              Program Kerja
            </Link>

            {/* Dropdown Layanan Kami (between Program Kerja and Galeri) */}
            <div className="nav-dropdown">
              <Link
                href="/layanan"
                className={`nav-link dropdown-toggle ${isActive("/layanan") ? "active" : ""}`}
              >
                <span>Layanan Kami</span>
                <ChevronDown size={14} />
              </Link>
              <div className="dropdown-menu dropdown-menu-narrow">
                <Link href="/layanan/kalender" className="dropdown-item">
                  <Calendar size={16} style={{ color: "var(--vk-soft-blue)" }} />
                  <div className="dropdown-item-meta">
                    <span
                      className="dropdown-item-name"
                      style={{ color: "var(--vk-navy)", fontWeight: 600 }}
                    >
                      Kalender FTI
                    </span>
                  </div>
                </Link>
                <Link href="/layanan/aspirasi" className="dropdown-item">
                  <MessageSquarePlus size={16} style={{ color: "var(--vk-soft-blue)" }} />
                  <div className="dropdown-item-meta">
                    <span
                      className="dropdown-item-name"
                      style={{ color: "var(--vk-navy)", fontWeight: 600 }}
                    >
                      Sampaikan Aspirasi
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            <Link
              href="/galeri"
              className={`nav-link ${isActive("/galeri") ? "active" : ""}`}
            >
              Galeri
            </Link>
          </div>

          {/* Right Action: Outlined Login Pengurus / User Menu (NO Aspirasi button here) */}
          <div className="navbar-actions">
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="btn btn-outline btn-sm"
                >
                  <span style={{ maxWidth: "140px", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {user.full_name}
                  </span>
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-48 z-50 p-1.5 shadow-lg"
                    style={{
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    <Link
                      href={getRoleRedirectPath(user.role)}
                      className="dropdown-item"
                    >
                      <LayoutDashboard size={15} style={{ color: "var(--vk-soft-blue)" }} />
                      <span className="dropdown-item-name">Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="dropdown-item w-full text-left"
                      style={{ color: "#B91C1C" }}
                    >
                      <LogOut size={15} />
                      <span className="dropdown-item-name" style={{ color: "#B91C1C" }}>
                        Keluar
                      </span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="btn btn-outline btn-sm">
                <Lock size={14} />
                <span>Login Pengurus</span>
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              className="navbar-toggle"
              id="mobile-menu-toggle"
              aria-label="Buka Menu Navigasi"
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      <div
        className={`mobile-drawer ${drawerOpen ? "open" : ""}`}
        id="mobile-drawer"
      >
        <Link
          href="/vismayakriya"
          className={`mobile-nav-link ${isActive("/vismayakriya") ? "active" : ""}`}
        >
          Beranda
        </Link>

        {/* Mobile Tentang Accordion */}
        <div>
          <button
            type="button"
            className={`mobile-nav-link w-full flex items-center justify-between ${
              isActive("/tentang") ? "active" : ""
            }`}
            onClick={() => setMobileTentangOpen((prev) => !prev)}
          >
            <span>Tentang</span>
            <ChevronDown
              size={16}
              style={{
                transform: mobileTentangOpen ? "rotate(180deg)" : "none",
                transition: "transform 200ms",
              }}
            />
          </button>
          {mobileTentangOpen && (
            <div className="pl-4 space-y-1">
              <Link href="/tentang" className="mobile-nav-link text-sm">
                Profil Kabinet
              </Link>
              <Link href="/tentang#ormawa-fti" className="mobile-nav-link text-sm">
                Himpunan &amp; UKM
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Dinas & Biro Accordion */}
        <div>
          <button
            type="button"
            className={`mobile-nav-link w-full flex items-center justify-between ${
              isActive("/dinas") ? "active" : ""
            }`}
            onClick={() => setMobileDinasOpen((prev) => !prev)}
          >
            <span>Dinas &amp; Biro</span>
            <ChevronDown
              size={16}
              style={{
                transform: mobileDinasOpen ? "rotate(180deg)" : "none",
                transition: "transform 200ms",
              }}
            />
          </button>
          {mobileDinasOpen && (
            <div className="pl-4 space-y-1">
              <Link href="/dinas" className="mobile-nav-link text-sm">
                Semua Dinas &amp; Biro
              </Link>
              {dinas.map((d) => (
                <Link
                  key={d.id}
                  href={`/dinas/${d.slug}`}
                  className="mobile-nav-link text-sm"
                >
                  {d.jenis} {d.nama_singkat}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/program-kerja"
          className={`mobile-nav-link ${isActive("/program-kerja") ? "active" : ""}`}
        >
          Program Kerja
        </Link>

        {/* Mobile Layanan Kami Accordion */}
        <div>
          <button
            type="button"
            className={`mobile-nav-link w-full flex items-center justify-between ${
              isActive("/layanan") ? "active" : ""
            }`}
            onClick={() => setMobileLayananOpen((prev) => !prev)}
          >
            <span>Layanan Kami</span>
            <ChevronDown
              size={16}
              style={{
                transform: mobileLayananOpen ? "rotate(180deg)" : "none",
                transition: "transform 200ms",
              }}
            />
          </button>
          {mobileLayananOpen && (
            <div className="pl-4 space-y-1">
              <Link href="/layanan/kalender" className="mobile-nav-link text-sm">
                Kalender FTI
              </Link>
              <Link href="/layanan/aspirasi" className="mobile-nav-link text-sm">
                Sampaikan Aspirasi
              </Link>
            </div>
          )}
        </div>

        <Link
          href="/galeri"
          className={`mobile-nav-link ${isActive("/galeri") ? "active" : ""}`}
        >
          Galeri
        </Link>

        <div className="pt-4 border-t border-[var(--vk-border)] mt-3 space-y-2">
          {user ? (
            <>
              <Link
                href={getRoleRedirectPath(user.role)}
                className="btn btn-outline w-full justify-center"
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-secondary w-full justify-center"
                style={{ color: "#B91C1C" }}
              >
                <LogOut size={16} />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn-outline w-full justify-center">
              <Lock size={16} />
              <span>Login Pengurus</span>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
