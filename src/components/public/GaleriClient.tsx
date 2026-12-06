"use client";

import React, { useMemo, useState } from "react";
import type { PublicGalleryAlbum } from "@/lib/seed/vismayakriya-fallback";
import { GalleryLightbox, type LightboxItem } from "./GalleryLightbox";

const CATEGORIES = [
  { key: "all", label: "Semua Dokumentasi" },
  { key: "Kegiatan", label: "Kegiatan Akbar" },
  { key: "Pengabdian", label: "Pengabdian Masyarakat" },
  { key: "Akademik", label: "Akademik & Riset" },
  { key: "Rapat", label: "Rapat & Koordinasi" },
  { key: "Internal", label: "Internal Kabinet" },
  { key: "Eksternal", label: "Diplomasi Eksternal" },
];

export function GaleriClient({ albums }: { albums: PublicGalleryAlbum[] }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const items: LightboxItem[] = useMemo(() => {
    const filteredAlbums = albums.filter(
      (a) =>
        activeCategory === "all" ||
        (a.kategori || "Kegiatan")
          .toLowerCase()
          .includes(activeCategory.toLowerCase())
    );

    const flat: LightboxItem[] = [];
    for (const album of filteredAlbums) {
      if (album.photos.length > 0) {
        for (const photo of album.photos) {
          flat.push({
            image: photo.image_url,
            title: photo.caption || album.judul,
            category: album.kategori || "Kegiatan",
            date: album.tanggal,
            description: album.deskripsi,
          });
        }
      } else if (album.cover_url) {
        flat.push({
          image: album.cover_url,
          title: album.judul,
          category: album.kategori || "Kegiatan",
          date: album.tanggal,
          description: album.deskripsi,
        });
      }
    }
    return flat;
  }, [albums, activeCategory]);

  return (
    <>
      {/* Category Filter Tabs */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "0.6rem",
          flexWrap: "wrap",
          marginBottom: "2.5rem",
        }}
      >
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            className={`pill-btn ${activeCategory === c.key ? "active" : ""} gallery-filter-btn`}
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
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "4rem 1.5rem",
              background: "var(--vk-card)",
              border: "1px solid var(--vk-border)",
              borderRadius: "12px",
            }}
          >
            <p style={{ color: "var(--vk-body-text)", fontWeight: 500 }}>
              Belum ada dokumentasi pada kategori ini.
            </p>
          </div>
        ) : (
          items.map((item, index) => (
            <div
              key={`${item.image}-${index}`}
              className="gallery-item"
              onClick={() => {
                setLightboxIndex(index);
                setLightboxOpen(true);
              }}
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title || "Dokumentasi BEM KM FTI"}
                  className="gallery-thumb"
                  loading="lazy"
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    background: "var(--vk-primary-light)",
                    color: "var(--vk-primary-dark)",
                  }}
                >
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                    Foto Segera Hadir
                  </span>
                </div>
              )}
              <div className="gallery-overlay">
                {item.category && (
                  <span className="gallery-cat-tag">{item.category}</span>
                )}
                <h3 className="gallery-title">{item.title}</h3>
                {item.date && <div className="gallery-date">{item.date}</div>}
              </div>
            </div>
          ))
        )}
      </div>

      <GalleryLightbox
        items={items}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={(idx) => setLightboxIndex(idx)}
      />
    </>
  );
}
