import React, { useState, useEffect } from 'react';
import { api } from '../utils/api.js';
import { GalleryLightboxVismayakriya } from './gallerylightboxvismayakriya.jsx';

export function GaleriVismayakriya() {
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const categories = [
    { key: "all", label: "Semua Dokumentasi" },
    { key: "Kegiatan", label: "Kegiatan Akbar" },
    { key: "Pengabdian", label: "Pengabdian Masyarakat" },
    { key: "Akademik", label: "Akademik & Riset" },
    { key: "Rapat", label: "Rapat & Koordinasi" },
    { key: "Internal", label: "Internal Kabinet" },
    { key: "Eksternal", label: "Diplomasi Eksternal" }
  ];

  useEffect(() => {
    async function loadItems() {
      const data = await api.getGallery(activeCategory);
      setItems(data);
    }
    loadItems();
  }, [activeCategory]);

  const handleOpenLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <div className="gallery-page">
      {/* Sub-Hero Banner */}
      <section className="section subhero-banner">
        <div className="container text-center" style={{ textAlign: 'center' }}>
          <div className="section-tag">Jejak Langkah & Dokumentasi</div>
          <h1 className="section-title" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', color: 'var(--vk-navy)' }}>Galeri Vismayakriya</h1>
          <p className="section-subtitle" style={{ color: 'var(--vk-body-text)' }}>
            Rekaman visual dedikasi, kebersamaan, dan dinamika pergerakan fungsionaris BEM KM FTI Universitas Andalas.
          </p>
          <div className="section-divider"></div>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section className="section section-dark-alt" style={{ background: 'var(--vk-surface-alt)' }}>
        <div className="container">
          {/* Category Filter Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            {categories.map(c => (
              <button
                key={c.key}
                className={`pill-btn ${activeCategory === c.key ? 'active' : ''} gallery-filter-btn`}
                data-category={c.key}
                type="button"
                onClick={() => setActiveCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <div className="gallery-grid" id="gallery-grid-container">
            {items.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 1.5rem', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderRadius: '12px' }}>
                <p style={{ color: 'var(--vk-body-text)', fontWeight: 500 }}>Belum ada dokumentasi pada kategori ini.</p>
              </div>
            ) : (
              items.map((item, index) => (
                <div
                  key={item.id || index}
                  className="gallery-item"
                  data-index={index}
                  onClick={() => handleOpenLightbox(index)}
                >
                  {item.image ? (
                    <img src={item.image} alt={item.title || 'Dokumentasi Vismayakriya'} className="gallery-thumb" loading="lazy" />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'var(--vk-primary-light)', color: 'var(--vk-primary-dark)' }}>
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                      </svg>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Foto Segera Hadir</span>
                    </div>
                  )}
                  <div className="gallery-overlay">
                    <span className="gallery-cat-tag">{item.category}</span>
                    <h3 className="gallery-title">{item.title}</h3>
                    <div className="gallery-date">{item.date}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <GalleryLightboxVismayakriya
        items={items}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={(idx) => setLightboxIndex(idx)}
      />
    </div>
  );
}
