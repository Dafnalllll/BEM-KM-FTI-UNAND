import React, { useState, useEffect } from 'react';
import { cabinetInfo } from '../../../../../data/VismayaKriya/organization.js';
import { MemberModalVismayakriya } from './membermodalvismayakriya.jsx';
import { ProgramModalVismayakriya } from './programmodalvismayakriya.jsx';
import { GalleryLightboxVismayakriya } from '../galeri/gallerylightboxvismayakriya.jsx';
import { api } from '../utils/api.js';
import { resolveAsset } from '../utils/helpers.js';

const GALLERY_OBJECT_POSITION = {
  audkes: 'center 58%',
  adkesma: 'center 46%',
  kso: 'center 60%',
  eksternal: 'center 48%',
  internal: 'center 55%',
  kastrat: 'center 42%',
  medinkraf: 'center 66%',
  psdm: 'center 68%',
  ristek: 'center 58%',
  sosmasling: 'center 48%'
};

export function DepartmentModalVismayakriya({ dept, isOpen, onClose }) {
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);

  const [selectedProker, setSelectedProker] = useState(null);
  const [prokerModalOpen, setProkerModalOpen] = useState(false);

  // Gallery Carousel & Lightbox State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchEndX, setTouchEndX] = useState(0);

  useEffect(() => {
    setCurrentSlide(0);
    setLightboxOpen(false);
  }, [dept?.id]);

  if (!isOpen || !dept) return null;

  const handleMemberClick = (member) => {
    setSelectedMember(member);
    setMemberModalOpen(true);
  };

  const handleProkerClick = async (progItem) => {
    try {
      const progObj = await api.getProgramById(progItem);
      if (progObj) {
        setSelectedProker(progObj);
        setProkerModalOpen(true);
      }
    } catch (e) {
      console.error('Failed to open proker detail:', e);
    }
  };

  const rawGallery = dept.galleryImages && dept.galleryImages.length > 0
    ? dept.galleryImages
    : [{ title: `Foto Pengurus ${dept.name}`, image: dept.banner || dept.coverPhoto, date: 'Periode 2025/2026' }];

  const slides = rawGallery.map(g => ({
    title: g.title || `Kegiatan ${dept.name}`,
    image: resolveAsset(g.image || dept.banner),
    date: g.date || 'Periode 2026',
    category: `${dept.type} ${dept.shortName}`,
    description: dept.name
  }));

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    if (distance > 40) {
      handleNextSlide();
    } else if (distance < -40) {
      handlePrevSlide();
    }
    setTouchStartX(0);
    setTouchEndX(0);
  };

  return (
    <>
      <div
        className="vismayakriya-page department-full-view"
        style={{
          width: '100%',
          minHeight: '100vh',
          background: 'var(--vk-surface)',
          color: 'var(--vk-navy)',
          paddingTop: '6.5rem',
          paddingBottom: '4rem'
        }}
      >
        <div className="container" style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 1.5rem' }}>
          {/* Top Back Navigation Link */}
          <div style={{ marginBottom: '1.5rem' }}>
            <button
              onClick={onClose}
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--vk-primary-dark)',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: 0
              }}
            >
              <span>&larr;</span> Kembali ke Katalog Dinas & Biro
            </button>
          </div>

          {/* Department Header Identity */}
          <div
            style={{
              background: 'var(--vk-card)',
              border: '1px solid var(--vk-border)',
              borderRadius: '12px',
              padding: '1.75rem 2rem',
              marginBottom: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              flexWrap: 'wrap'
            }}
          >
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '10px',
                background: 'var(--vk-surface)',
                border: '1px solid var(--vk-border)',
                padding: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <img src={resolveAsset(dept.logo)} alt={dept.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>

            <div style={{ flexGrow: 1 }}>
              <span
                style={{
                  display: 'inline-block',
                  background: 'var(--vk-primary-light)',
                  color: 'var(--vk-primary-dark)',
                  border: '1px solid var(--vk-border)',
                  borderRadius: '6px',
                  padding: '0.25rem 0.75rem',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  marginBottom: '0.5rem'
                }}
              >
                {dept.type} &bull; {cabinetInfo.cabinet}
              </span>
              <h1 style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.25rem)', fontWeight: 700, color: 'var(--vk-navy)', lineHeight: 1.25, margin: 0 }}>
                {dept.type} {dept.name}
              </h1>
            </div>
          </div>

          {/* 1. GALERI FOTO PENGURUS & KEGIATAN (FULL-WIDTH COVER WITH FACE FRAMING + CLICK TO ZOOM) */}
          <div style={{ marginBottom: '2rem', position: 'relative' }}>
            <div
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLightboxOpen(true); }}
              title="Klik untuk melihat foto penuh"
              style={{
                width: '100%',
                height: '500px',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid var(--vk-border)',
                boxShadow: 'var(--shadow-md)',
                background: 'var(--vk-navy)',
                position: 'relative',
                userSelect: 'none',
                touchAction: 'pan-y',
                cursor: 'pointer'
              }}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {/* Slide Image - full-bleed cover positioned to keep all faces visible */}
              <img
                src={resolveAsset(slides[currentSlide]?.image)}
                alt={slides[currentSlide]?.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: GALLERY_OBJECT_POSITION[dept.id] || 'center',
                  display: 'block',
                  transition: 'opacity 0.25s ease-out'
                }}
              />

              {/* Subtle Bottom Gradient Overlay for Caption Readability */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(31,51,71,0) 60%, rgba(31,51,71,0.85) 100%)',
                  pointerEvents: 'none'
                }}
              ></div>

              {/* Expand / Full Photo Hint Badge */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(31, 51, 71, 0.78)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  borderRadius: '8px',
                  padding: '0.4rem 0.75rem',
                  color: '#ffffff',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  cursor: 'pointer',
                  zIndex: 10
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <polyline points="9 21 3 21 3 15"></polyline>
                  <line x1="21" y1="3" x2="14" y2="10"></line>
                  <line x1="3" y1="21" x2="10" y2="14"></line>
                </svg>
                <span>Lihat Foto Penuh</span>
              </button>

              {/* Prev Button Arrow */}
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevSlide();
                  }}
                  aria-label="Foto Sebelumnya"
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '1rem',
                    transform: 'translateY(-50%)',
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: 'rgba(31, 51, 71, 0.72)',
                    border: '1px solid rgba(255, 255, 255, 0.28)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: 10,
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'var(--vk-soft-blue)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(31, 51, 71, 0.72)';
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                </button>
              )}

              {/* Next Button Arrow */}
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextSlide();
                  }}
                  aria-label="Foto Selanjutnya"
                  style={{
                    position: 'absolute',
                    top: '50%',
                    right: '1rem',
                    transform: 'translateY(-50%)',
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: 'rgba(31, 51, 71, 0.72)',
                    border: '1px solid rgba(255, 255, 255, 0.28)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: 10,
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'var(--vk-soft-blue)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(31, 51, 71, 0.72)';
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              )}

              {/* Slide Caption Info Overlay */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '1.5rem',
                  left: '1.5rem',
                  right: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  gap: '1rem',
                  zIndex: 5
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      background: 'var(--vk-primary-light)',
                      color: 'var(--vk-primary-dark)',
                      border: '1px solid var(--vk-border)',
                      borderRadius: '6px',
                      padding: '0.2rem 0.65rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      marginBottom: '0.4rem'
                    }}
                  >
                    {slides[currentSlide]?.date}
                  </span>
                  <h4 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>
                    {slides[currentSlide]?.title}
                  </h4>
                </div>

                {/* Counter Tag */}
                {slides.length > 1 && (
                  <span
                    style={{
                      background: 'rgba(31, 51, 71, 0.82)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '6px',
                      padding: '0.25rem 0.75rem',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#ffffff',
                      flexShrink: 0
                    }}
                  >
                    {currentSlide + 1} / {slides.length}
                  </span>
                )}
              </div>

              {/* Pagination Dots */}
              {slides.length > 1 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '0.6rem',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    gap: '0.45rem',
                    zIndex: 10
                  }}
                >
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide(idx);
                      }}
                      aria-label={`Slide ${idx + 1}`}
                      style={{
                        width: idx === currentSlide ? '22px' : '8px',
                        height: '8px',
                        borderRadius: '6px',
                        background: idx === currentSlide ? 'var(--vk-hero-blue)' : 'rgba(255,255,255,0.45)',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    ></button>
                  ))}
                </div>
              )}
            </div>
          </div>


          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* 2. DESKRIPSI & PERAN CARD */}
            <div
              style={{
                background: 'var(--vk-card)',
                border: '1px solid var(--vk-border)',
                borderRadius: '12px',
                padding: '1.75rem',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--vk-navy)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--vk-soft-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                Deskripsi & Peran
              </h3>

              <p style={{ color: 'var(--vk-body-text)', fontSize: '0.95rem', lineHeight: 1.75, marginBottom: '1.5rem', fontWeight: 400 }}>
                {dept.description}
              </p>

              {/* Visi & Misi Box */}
              <div
                style={{
                  background: 'var(--vk-surface)',
                  border: '1px solid var(--vk-border)',
                  borderRadius: '12px',
                  padding: '1.5rem'
                }}
              >
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--vk-primary-dark)', marginBottom: '0.4rem' }}>
                    VISI DEPARTEMEN
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--vk-navy)', lineHeight: 1.6 }}>
                    "{dept.vision}"
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--vk-primary-dark)', marginBottom: '0.75rem' }}>
                    MISI UTAMA
                  </div>
                  {(dept.missions || []).map((m, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          background: 'var(--vk-soft-blue)',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          flexShrink: 0,
                          marginTop: '2px'
                        }}
                      >
                        {idx + 1}
                      </div>
                      <div style={{ fontSize: '0.9375rem', color: 'var(--vk-body-text)', lineHeight: 1.65, fontWeight: 400 }}>{m}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. JAJARAN PIMPINAN GRID */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--vk-navy)', margin: 0 }}>
                  Jajaran Pimpinan
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
                {(dept.leaders || []).map((l, i) => (
                  <div
                    key={i}
                    onClick={() => handleMemberClick(l)}
                    style={{
                      background: 'var(--vk-card)',
                      border: '1px solid var(--vk-border)',
                      borderRadius: '12px',
                      padding: '1.35rem 1rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'transform 0.2s, border-color 0.2s',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = 'var(--vk-border-hover)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--vk-border)';
                    }}
                  >
                    <div
                      style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '2px solid var(--vk-soft-blue)',
                        margin: '0 auto 0.85rem',
                        background: 'var(--vk-surface)'
                      }}
                    >
                      <img src={resolveAsset(l.image)} alt={l.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>

                    <div style={{ fontWeight: 600, color: 'var(--vk-navy)', fontSize: '0.95rem', marginBottom: '0.25rem' }}>{l.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--vk-primary-dark)', fontWeight: 600, marginBottom: '0.75rem' }}>{l.role}</div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMemberClick(l);
                      }}
                      style={{
                        background: 'var(--vk-primary-light)',
                        color: 'var(--vk-primary-dark)',
                        border: '1px solid var(--vk-border)',
                        borderRadius: '8px',
                        padding: '0.3rem 0.85rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Detail
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. FUNGSIONARIS & STAF GRID */}
            {dept.staff && dept.staff.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--vk-navy)', margin: 0 }}>
                    Fungsionaris & Staf
                  </h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: '1rem' }}>
                  {dept.staff.map((s, i) => (
                    <div
                      key={i}
                      onClick={() => handleMemberClick(s)}
                      style={{
                        background: 'var(--vk-card)',
                        border: '1px solid var(--vk-border)',
                        borderRadius: '12px',
                        padding: '1.15rem 0.75rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, border-color 0.2s',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.borderColor = 'var(--vk-border-hover)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = 'var(--vk-border)';
                      }}
                    >
                      <div
                        style={{
                          width: '70px',
                          height: '70px',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          border: '2px solid var(--vk-soft-blue)',
                          margin: '0 auto 0.75rem',
                          background: 'var(--vk-surface)'
                        }}
                      >
                        <img src={resolveAsset(s.image)} alt={s.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>

                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--vk-navy)', marginBottom: '0.2rem' }}>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--vk-primary-dark)', fontWeight: 600, marginBottom: '0.6rem' }}>{s.role || `Staf ${dept.shortName}`}</div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMemberClick(s);
                        }}
                        style={{
                          background: 'var(--vk-primary-light)',
                          color: 'var(--vk-primary-dark)',
                          border: '1px solid var(--vk-border)',
                          borderRadius: '8px',
                          padding: '0.25rem 0.75rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Detail
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. PROGRAM KERJA YANG DIKELOLA GRID */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--vk-navy)', margin: 0 }}>
                  Program Kerja yang Dikelola ({(dept.programs || []).length} Proker)
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                {(dept.programs || []).map((progItem, i) => {
                  const titleStr = typeof progItem === 'string' ? progItem : progItem.title;
                  return (
                    <div
                      key={i}
                      onClick={() => handleProkerClick(progItem)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '1rem 1.25rem',
                        borderRadius: '12px',
                        background: 'var(--vk-card)',
                        border: '1px solid var(--vk-border)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.background = 'var(--vk-surface-alt)';
                        e.currentTarget.style.borderColor = 'var(--vk-border-hover)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = 'var(--vk-card)';
                        e.currentTarget.style.borderColor = 'var(--vk-border)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--vk-soft-blue)', flexShrink: 0 }}></div>
                      <div style={{ fontWeight: 600, color: 'var(--vk-navy)', fontSize: '0.92rem', flexGrow: 1, textTransform: 'capitalize' }}>
                        {titleStr}
                      </div>
                      <span style={{ fontSize: '0.82rem', color: 'var(--vk-primary-dark)', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>Detail &rarr;</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Member Biodata Modal */}
      <MemberModalVismayakriya
        member={selectedMember}
        isOpen={memberModalOpen}
        onClose={() => {
          setMemberModalOpen(false);
          setSelectedMember(null);
        }}
      />

      {/* Program Detail Modal */}
      <ProgramModalVismayakriya
        proker={selectedProker}
        isOpen={prokerModalOpen}
        onClose={() => {
          setProkerModalOpen(false);
          setSelectedProker(null);
        }}
      />

      {/* Full Photo Lightbox Modal */}
      <GalleryLightboxVismayakriya
        items={slides}
        currentIndex={currentSlide}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={(idx) => setCurrentSlide(idx)}
      />
    </>
  );
}
