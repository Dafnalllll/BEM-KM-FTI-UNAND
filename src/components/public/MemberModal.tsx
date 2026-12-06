"use client";

import React, { useEffect } from "react";
import type { PublicStaff } from "@/lib/seed/vismayakriya-fallback";

export function MemberModal({
  member,
  isOpen,
  onClose,
}: {
  member: PublicStaff | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  const instagramUrl = member.instagram_url || "#";
  const linkedinUrl = member.linkedin_url || "#";

  const formatAngkatan = (val?: string) => {
    if (!val) return "Angkatan 2024";
    if (val.toLowerCase().includes("angkatan")) return val;
    return `Angkatan ${val}`;
  };

  return (
    <div
      className="vismayakriya-page modal-overlay open"
      id="member-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(31, 51, 71, 0.55)",
        zIndex: 1200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem 1rem",
        boxSizing: "border-box",
        overflowY: "auto",
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).id === "member-modal-overlay") onClose();
      }}
    >
      <div
        className="modal-dialog"
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "var(--vk-card)",
          border: "1px solid var(--vk-border)",
          borderRadius: "12px",
          boxShadow: "0 16px 40px rgba(31, 51, 71, 0.16)",
          position: "relative",
          padding: "2.25rem 1.75rem 1.75rem",
          textAlign: "center",
          color: "var(--vk-navy)",
          overflow: "hidden",
          margin: "auto",
          boxSizing: "border-box",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close-btn"
          id="member-modal-close"
          aria-label="Tutup Biodata"
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            width: "34px",
            height: "34px",
            borderRadius: "10px",
            background: "var(--vk-surface)",
            border: "1px solid var(--vk-border)",
            color: "var(--vk-navy)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Circular Avatar */}
        <div
          style={{
            width: "104px",
            height: "104px",
            borderRadius: "50%",
            overflow: "hidden",
            border: "2px solid var(--vk-soft-blue)",
            margin: "0 auto 1.15rem",
            background: "var(--vk-surface)",
            flexShrink: 0,
          }}
        >
          {member.foto_url ? (
            <img
              src={member.foto_url}
              alt={member.nama}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                color: "var(--vk-primary-dark)",
              }}
            >
              {member.nama.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <h3
          style={{
            fontSize: "1.375rem",
            fontWeight: 700,
            color: "var(--vk-navy)",
            marginBottom: "0.25rem",
            letterSpacing: "-0.01em",
          }}
        >
          {member.nama}
        </h3>

        <div
          style={{
            color: "var(--vk-primary-dark)",
            fontWeight: 600,
            fontSize: "0.9rem",
            marginBottom: "1.35rem",
          }}
        >
          {member.jabatan || "Fungsionaris BEM KM FTI"}
        </div>

        <div
          style={{
            background: "var(--vk-surface)",
            border: "1px solid var(--vk-border)",
            borderRadius: "12px",
            padding: "1rem 1.25rem",
            marginBottom: "1.35rem",
            textAlign: "left",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.9rem",
            }}
          >
            <span style={{ color: "var(--vk-primary-dark)", fontWeight: 600 }}>
              Jurusan
            </span>
            <span style={{ color: "var(--vk-navy)", fontWeight: 600 }}>
              {member.prodi || member.jurusan || "FTI UNAND"}
            </span>
          </div>

          <div
            style={{
              height: "1px",
              background: "var(--vk-border)",
              margin: "0.75rem 0",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.9rem",
            }}
          >
            <span style={{ color: "var(--vk-primary-dark)", fontWeight: 600 }}>
              Angkatan
            </span>
            <span style={{ color: "var(--vk-navy)", fontWeight: 600 }}>
              {formatAngkatan(member.angkatan)}
            </span>
          </div>
        </div>

        <div
          style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--vk-primary-dark)",
            marginBottom: "0.75rem",
            textAlign: "center",
          }}
        >
          TAUTAN MEDIA SOSIAL
        </div>

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
          >
            <span>Instagram</span>
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
          >
            <span>LinkedIn</span>
          </a>
        </div>
      </div>
    </div>
  );
}
