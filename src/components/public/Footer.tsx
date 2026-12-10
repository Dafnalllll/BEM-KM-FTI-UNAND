import Link from "next/link";
import Image from "next/image";
import { Lock, Mail, MapPin, Instagram, Linkedin, Youtube } from "lucide-react";
import type { PublicKabinet, PublicSiteSettings } from "@/lib/seed/vismayakriya-fallback";

interface FooterProps {
  settings: PublicSiteSettings;
  kabinet: PublicKabinet;
}

export function Footer({ settings, kabinet }: FooterProps) {
  return (
    <footer
      style={{ backgroundColor: "var(--color-footer-bg)" }}
      className="border-t border-[var(--color-card-border)] text-[var(--color-heading)] mt-auto"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {settings.logo_url && (
                <Image
                  src={settings.logo_url}
                  alt={settings.nama_organisasi}
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              )}
              <div>
                <p className="font-bold text-base text-[var(--color-heading)]">
                  {settings.nama_organisasi}
                </p>
                <p className="text-xs text-[var(--color-body)]">
                  {kabinet.nama} • {kabinet.periode}
                </p>
              </div>
            </div>
            <p className="text-sm text-[var(--color-body)] leading-relaxed">
              {settings.subjudul_organisasi}
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-heading)] mb-3">
              Navigasi
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <Link href="/tentang" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Tentang Kabinet
                </Link>
              </li>
              <li>
                <Link href="/dinas" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Dinas &amp; Biro
                </Link>
              </li>
              <li>
                <Link href="/program-kerja" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Program Kerja
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Galeri Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/kabinet" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Arsip Kabinet
                </Link>
              </li>
            </ul>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-heading)] mb-3">
              Layanan Mahasiswa
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <Link href="/layanan/kalender" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Kalender FTI
                </Link>
              </li>
              <li>
                <Link href="/layanan/aspirasi" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Sampaikan Aspirasi
                </Link>
              </li>
              <li>
                <Link href="/layanan/aspirasi/lacak" className="hover:text-[var(--color-primary-dark)] transition-colors">
                  Lacak Aspirasi
                </Link>
              </li>
              <li className="pt-1">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--color-primary-dark)] hover:underline"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Login Pengurus
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-heading)]">
              Kontak &amp; Media Sosial
            </h3>
            <div className="space-y-2 text-sm text-[var(--color-body)]">
              {settings.alamat && (
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[var(--color-primary-dark)]" />
                  <span>{settings.alamat}</span>
                </p>
              )}
              {settings.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--color-primary-dark)]" />
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 pt-1">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram BEM KM FTI UNAND"
                  className="rounded-lg p-2 bg-white/60 text-[var(--color-heading)] hover:bg-white transition-colors"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {settings.linkedin_url && (
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn BEM KM FTI UNAND"
                  className="rounded-lg p-2 bg-white/60 text-[var(--color-heading)] hover:bg-white transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube BEM KM FTI UNAND"
                  className="rounded-lg p-2 bg-white/60 text-[var(--color-heading)] hover:bg-white transition-colors"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--color-card-border)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-body)]">
          <p>{settings.teks_footer}</p>
          <p>Fakultas Teknologi Informasi — Universitas Andalas</p>
        </div>
      </div>
    </footer>
  );
}
