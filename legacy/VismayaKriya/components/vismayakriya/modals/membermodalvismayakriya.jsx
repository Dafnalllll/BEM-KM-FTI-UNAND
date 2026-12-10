import React, { useEffect } from 'react';
import { resolveAsset } from '../utils/helpers.js';

export function MemberModalVismayakriya({ member, isOpen, onClose }) {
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

  if (!isOpen || !member) return null;

  const instagramUrl = member.socials?.instagram || member.sosmed?.instagram || member.instagram || '#';
  const linkedinUrl = member.socials?.linkedin || member.sosmed?.linkedin || member.linkedin || '#';

  const formatAngkatan = (val) => {
    if (!val) return 'Angkatan 2022';
    if (String(val).toLowerCase().includes('angkatan')) return val;
    return `Angkatan ${val}`;
  };

  return (
    <div
      className="vismayakriya-page modal-overlay open"
      id="member-modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(31, 51, 71, 0.55)',
        zIndex: 1200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem 1rem',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
      onClick={(e) => {
        if (e.target.id === 'member-modal-overlay') onClose();
      }}
    >
      <div
        className="modal-dialog"
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'var(--vk-card)',
          border: '1px solid var(--vk-border)',
          borderRadius: '12px',
          boxShadow: '0 16px 40px rgba(31, 51, 71, 0.16)',
          position: 'relative',
          padding: '2.25rem 1.75rem 1.75rem',
          textAlign: 'center',
          color: 'var(--vk-navy)',
          overflow: 'hidden',
          margin: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          className="modal-close-btn"
          id="member-modal-close"
          aria-label="Tutup Biodata"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            width: '34px',
            height: '34px',
            borderRadius: '10px',
            background: 'var(--vk-surface)',
            border: '1px solid var(--vk-border)',
            color: 'var(--vk-navy)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {/* Circular Avatar */}
        <div
          style={{
            width: '104px',
            height: '104px',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '2px solid var(--vk-soft-blue)',
            margin: '0 auto 1.15rem',
            background: 'var(--vk-surface)',
            flexShrink: 0
          }}
        >
          <img
            src={resolveAsset(member.image || member.foto_fullbody || '/vismayakriya/dinasnexus/kegiatan/studio.webp')}
            alt={member.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        {/* Member Name */}
        <h3 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--vk-navy)', marginBottom: '0.25rem', letterSpacing: '-0.01em' }}>
          {member.name}
        </h3>

        {/* Role / Title */}
        <div style={{ color: 'var(--vk-primary-dark)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '1.35rem' }}>
          {member.role || member.title || 'Fungsionaris BEM KM FTI'}
        </div>

        {/* Info Box Container (Jurusan & Angkatan) */}
        <div
          style={{
            background: 'var(--vk-surface)',
            border: '1px solid var(--vk-border)',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            marginBottom: '1.35rem',
            textAlign: 'left'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--vk-primary-dark)', fontWeight: 600 }}>Jurusan</span>
            <span style={{ color: 'var(--vk-navy)', fontWeight: 600 }}>{member.jurusan || 'Teknik Komputer'}</span>
          </div>

          <div style={{ height: '1px', background: 'var(--vk-border)', margin: '0.75rem 0' }}></div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--vk-primary-dark)', fontWeight: 600 }}>Angkatan</span>
            <span style={{ color: 'var(--vk-navy)', fontWeight: 600 }}>{formatAngkatan(member.angkatan)}</span>
          </div>
        </div>

        {/* Section Heading: TAUTAN MEDIA SOSIAL */}
        <div
          style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--vk-primary-dark)',
            marginBottom: '0.75rem',
            textAlign: 'center'
          }}
        >
          TAUTAN MEDIA SOSIAL
        </div>

        {/* Social Action Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1rem',
              background: 'var(--vk-soft-blue)',
              color: '#ffffff',
              borderRadius: '10px',
              fontWeight: 600,
              fontSize: '0.875rem',
              textDecoration: 'none',
              transition: 'background-color 0.2s, transform 0.2s'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'var(--vk-primary-dark)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'var(--vk-soft-blue)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            <span>Instagram</span>
          </a>

          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1rem',
              background: 'var(--vk-primary-light)',
              color: 'var(--vk-primary-dark)',
              border: '1px solid var(--vk-border)',
              borderRadius: '10px',
              fontWeight: 600,
              fontSize: '0.875rem',
              textDecoration: 'none',
              transition: 'background-color 0.2s, transform 0.2s'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'var(--vk-hero-blue)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'var(--vk-primary-light)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
              <rect x="2" y="9" width="4" height="12"></rect>
              <circle cx="4" cy="4" r="2"></circle>
            </svg>
            <span>LinkedIn</span>
          </a>
        </div>
      </div>
    </div>
  );
}
