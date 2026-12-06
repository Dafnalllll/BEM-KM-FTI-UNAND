import Link from "next/link";
import { Lock, MapPin, Mail, Instagram } from "lucide-react";
import type { PublicKabinet, PublicSiteSettings } from "@/lib/seed/vismayakriya-fallback";

interface FooterProps {
  settings: PublicSiteSettings;
  kabinet: PublicKabinet;
}

export function Footer({ settings, kabinet }: FooterProps) {
  return (
    <footer className="site-footer" style={{ backgroundColor: "var(--color-footer-bg)" }}>
      <div className="container">
        <div
          className="footer-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "3rem",
          }}
        >
          {/* Col 1: Brand & Philosophy */}
          <div className="footer-brand">
            <div className="footer-logo-group">
              {(kabinet.logo_url || settings.logo_url) && (
                <img
                  src={kabinet.logo_url || settings.logo_url}
                  alt={kabinet.nama}
                  className="footer-logo"
                />
              )}
              <div>
                <div className="footer-brand-name">BEM KM FTI</div>
                <div className="footer-brand-sub">{kabinet.nama}</div>
              </div>
            </div>
            <p className="footer-desc">
              Lembaga eksekutif mahasiswa tertinggi Fakultas Teknologi Informasi Universitas Andalas. Menjadi simpul koneksi aspirasi, inovasi teknologi, dan pergerakan kolaboratif demi kemajuan KM FTI.
            </p>
            <div className="footer-socials">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-icon-btn"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Kontak & Sekretariat */}
          <div>
            <h4 className="footer-heading">Sekretariat</h4>
            {settings.alamat && (
              <div className="footer-contact-item">
                <MapPin className="footer-contact-icon" size={20} />
                <span>{settings.alamat}</span>
              </div>
            )}
            {settings.email && (
              <div className="footer-contact-item">
                <Mail className="footer-contact-icon" size={20} />
                <span>{settings.email}</span>
              </div>
            )}
            <div
              style={{
                marginTop: "1.25rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "0.75rem",
                alignItems: "center",
              }}
            >
              <span
                className="badge badge-status-ongoing"
                style={{ fontSize: "0.8rem", padding: "0.35rem 0.85rem" }}
              >
                Periode Kepengurusan {kabinet.periode}
              </span>
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  color: "var(--vk-primary-dark)",
                }}
              >
                <Lock size={13} />
                Login Pengurus
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="footer-bottom"
          style={{ justifyContent: "center", textAlign: "center" }}
        >
          <div>{settings.teks_footer}</div>
        </div>
      </div>
    </footer>
  );
}
