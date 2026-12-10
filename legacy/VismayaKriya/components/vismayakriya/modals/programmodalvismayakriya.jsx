import React, { useEffect } from 'react';
import { getStatusBadgeClass } from '../utils/helpers.js';

export function ProgramModalVismayakriya({ proker, isOpen, onClose }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !proker) return null;

  const objectives = proker.objectives && proker.objectives.length > 0
    ? proker.objectives
    : [
        "Meningkatkan efisiensi dan transparansi alur kerja keorganisasian.",
        "Memberikan dampak nyata dan terukur bagi seluruh civitas akademika FTI.",
        "Mewujudkan tata kelola berstandar yang ramah pengguna dan berkelanjutan."
      ];

  const tags = proker.tags && proker.tags.length > 0
    ? proker.tags
    : ["Vismayakriya", "Inovasi", "FTI", "Sinergi"];

  return (
    <div
      className="vismayakriya-page modal-overlay open"
      id="program-modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(31, 51, 71, 0.55)',
        zIndex: 1100,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '1.5rem 1rem',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
      onClick={(e) => {
        if (e.target.id === 'program-modal-overlay') onClose();
      }}
    >
      <div
        className="modal-dialog"
        style={{
          width: '100%',
          maxWidth: '1020px',
          maxHeight: '90vh',
          background: 'var(--vk-card)',
          border: '1px solid var(--vk-border)',
          borderRadius: '12px',
          boxShadow: '0 16px 40px rgba(31, 51, 71, 0.16)',
          overflowY: 'auto',
          color: 'var(--vk-navy)',
          position: 'relative',
          margin: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Banner Area */}
        <div style={{ padding: '2rem 2.25rem 1.5rem', borderBottom: '1px solid var(--vk-border)', background: 'var(--vk-surface)' }}>
          {/* Back Link */}
          <div style={{ marginBottom: '1.25rem' }}>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--vk-primary-dark)',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: 0
              }}
            >
              <span>&larr;</span> Kembali ke Katalog Program Kerja
            </button>
          </div>

          {/* Hero Banner Grid (Text Left, Image Right) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'center' }}>
            {/* Left Info Column */}
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                <span className={`badge ${getStatusBadgeClass(proker.status)}`} style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem', borderRadius: '6px' }}>
                  {proker.status || 'Sedang Berjalan'}
                </span>
                <span style={{ background: 'var(--vk-soft-blue)', color: '#ffffff', padding: '0.3rem 0.75rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600 }}>
                  {proker.category || 'Administrasi'}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--vk-primary-dark)', fontWeight: 600 }}>
                  &bull; {proker.department || 'Biro Audkes'}
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 700, color: 'var(--vk-navy)', lineHeight: 1.25, marginBottom: '0.75rem', letterSpacing: '-0.015em' }}>
                {proker.title}
              </h1>

              <p style={{ color: 'var(--vk-body-text)', fontSize: '0.95rem', lineHeight: 1.65, margin: 0, fontWeight: 400 }}>
                {proker.summary || proker.description}
              </p>
            </div>

            {/* Right Image Column */}
            {proker.image && (
              <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--vk-border)', height: '210px', boxShadow: 'var(--shadow-sm)' }}>
                <img
                  src={proker.image}
                  alt={proker.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Main Details Body (Left Grid + Right Sidebar) */}
        <div style={{ padding: '2rem 2.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.75rem' }}>
          {/* Main Left Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Metadata 3-Column Bar */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '1.25rem',
                background: 'var(--vk-surface)',
                border: '1px solid var(--vk-border)',
                borderRadius: '12px',
                padding: '1.15rem 1.35rem'
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--vk-primary-dark)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                  Waktu / Periode
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--vk-navy)' }}>
                  {proker.date || proker.period || 'Sepanjang Periode'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--vk-primary-dark)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                  Lokasi Kegiatan
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--vk-navy)' }}>
                  {proker.location || 'Fakultas Teknologi Informasi'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--vk-primary-dark)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                  Sasaran Peserta
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--vk-navy)' }}>
                  {proker.targetAudience || 'Seluruh Mahasiswa FTI'}
                </div>
              </div>
            </div>

            {/* Latar Belakang & Gambaran Acara Card */}
            <div
              style={{
                background: 'var(--vk-surface)',
                border: '1px solid var(--vk-border)',
                borderRadius: '12px',
                padding: '1.5rem'
              }}
            >
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--vk-navy)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--vk-soft-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                Latar Belakang & Gambaran Acara
              </h3>
              <p style={{ color: 'var(--vk-body-text)', fontSize: '0.9375rem', lineHeight: 1.7, margin: 0, fontWeight: 400 }}>
                {proker.description}
              </p>
            </div>

            {/* Tujuan Utama Program Kerja Card */}
            <div
              style={{
                background: 'var(--vk-surface)',
                border: '1px solid var(--vk-border)',
                borderRadius: '12px',
                padding: '1.5rem'
              }}
            >
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--vk-navy)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--vk-soft-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                Tujuan Utama Program Kerja
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {objectives.map((obj, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--vk-soft-blue)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '3px' }}>
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span style={{ fontSize: '0.9375rem', color: 'var(--vk-body-text)', lineHeight: 1.65, fontWeight: 400 }}>{obj}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div
            style={{
              background: 'var(--vk-surface)',
              border: '1px solid var(--vk-border)',
              borderRadius: '12px',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              height: 'fit-content'
            }}
          >
            {/* Penyelenggara Section */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--vk-primary-dark)', marginBottom: '0.4rem' }}>
                PENYELENGGARA
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--vk-navy)', marginBottom: '0.4rem' }}>
                {proker.department || 'Biro Audkes'}
              </div>
              <button
                onClick={onClose}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--vk-primary-dark)',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}
              >
                Lihat Profil Dinas &rarr;
              </button>
            </div>

            <div style={{ height: '1px', background: 'var(--vk-border)' }}></div>

            {/* Tags Section */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--vk-primary-dark)', marginBottom: '0.75rem' }}>
                KATA KUNCI / TAGS
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      background: 'var(--vk-primary-light)',
                      color: 'var(--vk-primary-dark)',
                      border: '1px solid var(--vk-border)',
                      padding: '0.35rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ height: '1px', background: 'var(--vk-border)' }}></div>

            {/* CTA Button */}
            <button
              onClick={onClose}
              className="btn btn-primary"
              style={{
                width: '100%',
                borderRadius: '10px',
                padding: '0.75rem 1.25rem',
                fontWeight: 600,
                fontSize: '0.9rem'
              }}
            >
              Eksplorasi Program Kerja Lainnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
