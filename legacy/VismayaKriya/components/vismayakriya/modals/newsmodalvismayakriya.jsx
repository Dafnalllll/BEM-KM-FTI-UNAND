import React, { useEffect } from 'react';

export function NewsModalVismayakriya({ article, isOpen, onClose }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  if (!isOpen || !article) return null;

  return (
    <div
      className="modal-overlay open"
      id="news-modal-overlay"
      onClick={(e) => {
        if (e.target.id === 'news-modal-overlay') onClose();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: '740px', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderRadius: '12px' }}>
        <div style={{ position: 'relative', width: '100%', height: '280px', overflow: 'hidden', background: 'var(--vk-navy)' }}>
          {article.thumbnail ? (
            <img src={article.thumbnail} alt={article.title || 'Berita Vismayakriya'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--vk-primary-dark)', color: 'var(--vk-primary-light)' }}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(31,51,71,0.18) 0%, rgba(31,51,71,0.88) 100%)' }}></div>
          <button className="modal-close-btn" id="news-modal-close" aria-label="Tutup" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
          <div style={{ position: 'absolute', bottom: '1.5rem', left: '2rem', right: '2rem' }}>
            {article.category && (
              <span className="badge" style={{ background: 'var(--vk-primary-light)', color: 'var(--vk-primary-dark)', marginBottom: '0.5rem', fontWeight: 600 }}>{article.category}</span>
            )}
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.25, margin: 0 }}>{article.title || 'Informasi Terkini'}</h2>
          </div>
        </div>
        <div className="modal-body" style={{ background: 'var(--vk-card)', padding: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--vk-body-text)', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--vk-border)', flexWrap: 'wrap' }}>
            <span>Oleh: <strong style={{ color: 'var(--vk-navy)' }}>{article.author}</strong></span>
            <span>&bull;</span>
            <span>{article.date}</span>
            <span>&bull;</span>
            <span>{article.readTime}</span>
          </div>
          <div
            style={{ color: 'var(--vk-body-text)', fontSize: '1rem', lineHeight: 1.75, fontWeight: 400 }}
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </div>
      </div>
    </div>
  );
}
