"use client";

import React, { useEffect, useCallback } from "react";

export interface LightboxItem {
  image: string;
  title: string;
  category?: string;
  date?: string;
  description?: string;
}

export function GalleryLightbox({
  items = [],
  currentIndex = 0,
  isOpen = false,
  onClose,
  onIndexChange,
}: {
  items: LightboxItem[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onIndexChange: (idx: number) => void;
}) {
  const next = useCallback(() => {
    if (items.length === 0) return;
    onIndexChange((currentIndex + 1) % items.length);
  }, [items.length, currentIndex, onIndexChange]);

  const prev = useCallback(() => {
    if (items.length === 0) return;
    onIndexChange((currentIndex - 1 + items.length) % items.length);
  }, [items.length, currentIndex, onIndexChange]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    },
    [isOpen, onClose, next, prev]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || items.length === 0) return null;
  const item = items[currentIndex];
  if (!item) return null;

  return (
    <div
      className="lightbox-modal open"
      id="gallery-lightbox-modal"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === "gallery-lightbox-modal") onClose();
      }}
    >
      <div className="lightbox-container">
        <button
          className="lightbox-close-btn"
          id="lightbox-btn-close"
          aria-label="Tutup Galeri"
          type="button"
          onClick={onClose}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {items.length > 1 && (
          <button
            className="lightbox-nav-btn lightbox-nav-prev"
            id="lightbox-btn-prev"
            aria-label="Foto Sebelumnya"
            type="button"
            onClick={prev}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        <div className="lightbox-img-wrap">
          {item.image ? (
            <img
              src={item.image}
              alt={item.title || "Dokumentasi BEM KM FTI"}
              id="lightbox-current-img"
              className="lightbox-img"
            />
          ) : (
            <div
              style={{
                width: "480px",
                maxWidth: "80vw",
                height: "320px",
                borderRadius: "12px",
                background: "var(--vk-card)",
                color: "var(--vk-primary-dark)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.75rem",
              }}
            >
              <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>
                Foto belum tersedia
              </span>
            </div>
          )}
        </div>

        {items.length > 1 && (
          <button
            className="lightbox-nav-btn lightbox-nav-next"
            id="lightbox-btn-next"
            aria-label="Foto Berikutnya"
            type="button"
            onClick={next}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}

        <div className="lightbox-caption">
          <div
            id="lightbox-count"
            style={{
              fontSize: "0.8rem",
              color: "var(--vk-hero-blue)",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "0.25rem",
            }}
          >
            {currentIndex + 1} / {items.length}
          </div>
          <div className="lightbox-caption-title" id="lightbox-caption-title">
            {item.title}
          </div>
          <div className="lightbox-caption-meta" id="lightbox-caption-meta">
            {[item.category, item.date, item.description]
              .filter(Boolean)
              .join(" • ")}
          </div>
        </div>
      </div>
    </div>
  );
}
