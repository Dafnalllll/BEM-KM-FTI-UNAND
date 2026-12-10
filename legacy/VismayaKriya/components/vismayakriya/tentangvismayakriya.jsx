import React, { useState, useEffect } from 'react';
import { cabinetInfo } from '../../../../data/VismayaKriya/organization.js';
import { departmentsData } from '../../../../data/VismayaKriya/departments.js';
import { ormawaData } from '../../../../data/VismayaKriya/ormawa.js';
import { api } from './utils/api.js';
import { DepartmentModalVismayakriya } from './modals/departmentmodalvismayakriya.jsx';
import { MemberModalVismayakriya } from './modals/membermodalvismayakriya.jsx';
import { OrmawaModalVismayakriya } from './modals/ormawamodalvismayakriya.jsx';
import { scrollToTop, resolveAsset } from './utils/helpers.js';

export function TentangVismayakriya() {
  const [info, setInfo] = useState(cabinetInfo);

  // Modals state
  const [selectedDept, setSelectedDept] = useState(null);
  const [deptModalOpen, setDeptModalOpen] = useState(false);

  const [selectedMember, setSelectedMember] = useState(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);

  const [selectedOrmawa, setSelectedOrmawa] = useState(null);
  const [ormawaModalOpen, setOrmawaModalOpen] = useState(false);

  const [ormawaFilter, setOrmawaFilter] = useState('all');

  useEffect(() => {
    async function loadInfo() {
      const data = await api.getCabinetInfo();
      setInfo(data);
    }
    loadInfo();
  }, []);

  const handleDeptClick = async (slug) => {
    try {
      const dept = await api.getDepartmentBySlug(slug);
      setSelectedDept(dept);
      setDeptModalOpen(true);
      scrollToTop();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMemberClick = (member) => {
    setSelectedMember(member);
    setMemberModalOpen(true);
  };

  const handleOrmawaClick = (ormawa) => {
    setSelectedOrmawa(ormawa);
    setOrmawaModalOpen(true);
    scrollToTop();
  };

  const filteredOrmawa = ormawaData.filter(o => ormawaFilter === 'all' || o.type === ormawaFilter);

  if (deptModalOpen && selectedDept) {
    return (
      <DepartmentModalVismayakriya
        dept={selectedDept}
        isOpen={true}
        onClose={() => {
          setDeptModalOpen(false);
          setSelectedDept(null);
          scrollToTop();
        }}
      />
    );
  }

  if (ormawaModalOpen && selectedOrmawa) {
    return (
      <OrmawaModalVismayakriya
        ormawa={selectedOrmawa}
        isOpen={true}
        onClose={() => {
          setOrmawaModalOpen(false);
          setSelectedOrmawa(null);
          scrollToTop();
        }}
      />
    );
  }

  return (
    <div className="about-page">
      {/* Sub-Hero Banner */}
      <section className="section subhero-banner">
        <div className="container text-center" style={{ textAlign: 'center' }}>
          <div className="section-tag">Mengenal Lebih Dekat</div>
          <h1 className="section-title" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', color: 'var(--vk-navy)' }}>Tentang {info.cabinet}</h1>
          <p className="section-subtitle" style={{ color: 'var(--vk-body-text)' }}>
            Merajut potensi mahasiswa, menghidupkan percikan inspirasi, dan menakhodai transformasi Fakultas Teknologi Informasi Universitas Andalas.
          </p>
          <div className="section-divider"></div>
        </div>
      </section>

      {/* PROFIL & FILOSOFI LOGO */}
      <section className="section section-dark-alt" style={{ background: 'var(--vk-surface-alt)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'center' }}>
            {/* Logo Visual Showcase */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              <div style={{ width: '260px', height: '260px', borderRadius: '12px', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', position: 'relative', zIndex: 2 }}>
                <img src={resolveAsset(info.logo)} alt="Logo Vismayakriya" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
                <span className="badge badge-status-ongoing" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
                  Logo Resmi {info.cabinet}
                </span>
              </div>
            </div>

            {/* Narasi Filosofi */}
            <div>
              <div className="section-tag" style={{ marginBottom: '0.75rem' }}>Identitas & Landasan Filosofis</div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--vk-navy)', marginBottom: '1rem', lineHeight: 1.25 }}>
                {info.philosophy?.title || "Simpul Pertemuan, Percikan Perubahan"}
              </h2>
              <p style={{ color: 'var(--vk-body-text)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '1.5rem', fontWeight: 400 }}>
                {info.philosophy?.concept}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {info.philosophy?.symbolism?.map((sym, idx) => (
                  <div key={idx} style={{ padding: '1rem 1.25rem', background: 'var(--vk-card)', borderLeft: '3px solid var(--vk-soft-blue)', borderRadius: '12px', borderTop: '1px solid var(--vk-border)', borderRight: '1px solid var(--vk-border)', borderBottom: '1px solid var(--vk-border)', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ fontWeight: 600, color: 'var(--vk-navy)', fontSize: '0.95rem', marginBottom: '0.25rem' }}>{sym.element}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--vk-body-text)', lineHeight: 1.6, fontWeight: 400 }}>{sym.meaning}</div>
                  </div>
                )) || null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISI KABINET */}
      <section className="section section-dark" style={{ background: 'var(--vk-surface)' }}>
        <div className="container">
          <div style={{ maxWidth: '920px', margin: '0 auto', textAlign: 'center', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderTop: '3px solid var(--vk-sand)', borderRadius: '12px', padding: '3rem 2.25rem', boxShadow: 'var(--shadow-sm)', position: 'relative', overflow: 'hidden' }}>
            <div className="section-tag" style={{ marginBottom: '1rem' }}>Visi Besar</div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--vk-navy)', marginBottom: '1.25rem' }}>VISI KABINET</h2>
            <blockquote style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(1.1rem, 2.2vw, 1.375rem)', color: 'var(--vk-primary-dark)', lineHeight: 1.65, fontWeight: 600, position: 'relative', margin: 0 }}>
              "{info.vision}"
            </blockquote>
          </div>
        </div>
      </section>

      {/* 5 MISI INTERAKTIF DALAM TIMELINE BERURUTAN */}
      <section className="section section-dark-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Rencana Strategis</div>
            <h2 className="section-title">{info.missions?.length || 3} Pilar Misi Vismayakriya</h2>
            <p className="section-subtitle">
              Langkah nyata dan terukur dalam merealisasikan marwah pergerakan, advokasi, dan kemajuan ekosistem mahasiswa FTI.
            </p>
            <div className="section-divider"></div>
          </div>

          {/* Timeline Misi */}
          <div className="mission-timeline">
            {info.missions?.map(m => (
              <div key={m.id} className="mission-item">
                <div className="mission-number-node">{m.id}</div>
                <div className="mission-card">
                  <h3 className="mission-title">{m.title}</h3>
                  <p className="mission-text">{m.desc}</p>
                </div>
              </div>
            )) || null}
          </div>
        </div>
      </section>

      {/* STRUKTUR ORGANISASI KABINET INTERAKTIF */}
      <section className="section section-dark" id="struktur-organisasi">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Hierarki Kelembagaan</div>
            <h2 className="section-title">Struktur Kabinet Vismayakriya</h2>
            <p className="section-subtitle">
              Bagan kepemimpinan terintegrasi: Klik pada Gubernur, Wagub, Sekda, Benda, atau Dinas untuk melihat detail biodata & profil lengkap.
            </p>
            <div className="section-divider"></div>
          </div>

          {/* Interactive Hierarchy Tree Container */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.75rem' }}>
            {/* Top: Governor & Vice Governor */}
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderRadius: '12px', padding: '1.25rem 1.75rem', boxShadow: 'var(--shadow-sm)', minWidth: '280px', cursor: 'pointer' }}
                onClick={() => handleMemberClick(info.leaders.governor)}
              >
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--vk-soft-blue)', flexShrink: 0, background: 'var(--vk-primary-light)' }}>
                  <img src={resolveAsset(info.leaders.governor.image)} alt={info.leaders.governor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-primary-dark)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Gubernur Mahasiswa</div>
                  <div style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--vk-navy)' }}>{info.leaders.governor.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-body-text)', fontWeight: 400, marginTop: '2px' }}>{info.leaders.governor.jurusan} &bull; {info.leaders.governor.angkatan}</div>
                </div>
              </div>

              <div
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderRadius: '12px', padding: '1.25rem 1.75rem', boxShadow: 'var(--shadow-sm)', minWidth: '280px', cursor: 'pointer' }}
                onClick={() => handleMemberClick(info.leaders.viceGovernor)}
              >
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--vk-soft-blue)', flexShrink: 0, background: 'var(--vk-primary-light)' }}>
                  <img src={resolveAsset(info.leaders.viceGovernor.image)} alt={info.leaders.viceGovernor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-primary-dark)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Wakil Gubernur</div>
                  <div style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--vk-navy)' }}>{info.leaders.viceGovernor.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-body-text)', fontWeight: 400, marginTop: '2px' }}>{info.leaders.viceGovernor.jurusan} &bull; {info.leaders.viceGovernor.angkatan}</div>
                </div>
              </div>
            </div>

            {/* Connector Line Down */}
            <div style={{ width: '2px', height: '28px', background: 'var(--vk-border-hover)' }}></div>

            {/* Middle: Secretariat & Finance */}
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderRadius: '12px', padding: '1.25rem 1.75rem', boxShadow: 'var(--shadow-sm)', minWidth: '280px', cursor: 'pointer' }}
                onClick={() => handleMemberClick(info.leaders.secretariat)}
              >
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--vk-soft-blue)', flexShrink: 0, background: 'var(--vk-primary-light)' }}>
                  <img src={resolveAsset(info.leaders.secretariat.image)} alt={info.leaders.secretariat.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-primary-dark)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Sekretariat</div>
                  <div style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--vk-navy)' }}>{info.leaders.secretariat.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-body-text)', fontWeight: 400, marginTop: '2px' }}>{info.leaders.secretariat?.title || "Sekretaris Daerah"}</div>
                </div>
              </div>

              <div
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--vk-card)', border: '1px solid var(--vk-border)', borderRadius: '12px', padding: '1.25rem 1.75rem', boxShadow: 'var(--shadow-sm)', minWidth: '280px', cursor: 'pointer' }}
                onClick={() => handleMemberClick(info.leaders.finance)}
              >
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--vk-soft-blue)', flexShrink: 0, background: 'var(--vk-primary-light)' }}>
                  <img src={resolveAsset(info.leaders.finance.image)} alt={info.leaders.finance.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-primary-dark)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Keuangan</div>
                  <div style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--vk-navy)' }}>{info.leaders.finance.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vk-body-text)', fontWeight: 400, marginTop: '2px' }}>{info.leaders.finance?.title || "Bendahara Daerah"}</div>
                </div>
              </div>
            </div>

            {/* Connector Line Down */}
            <div style={{ width: '2px', height: '28px', background: 'var(--vk-border-hover)' }}></div>

            {/* Grid: 10 Dinas & Biro */}
            <div style={{ width: '100%', marginTop: '0.5rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--vk-primary-dark)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Jajaran Pelaksana: 8 Dinas &bull; 2 Biro
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                {departmentsData.map(d => (
                  <div
                    key={d.id}
                    className="org-node-card hover-lift"
                    data-slug={d.slug}
                    style={{
                      background: 'var(--vk-card)',
                      border: '1px solid var(--vk-border)',
                      borderRadius: '12px',
                      padding: '1.25rem 1rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-sm)',
                      transition: 'all var(--transition-fast)'
                    }}
                    onClick={() => handleDeptClick(d.slug)}
                  >
                    <div style={{ width: '52px', height: '52px', margin: '0 auto 0.75rem', borderRadius: '10px', background: 'var(--vk-surface)', border: '1px solid var(--vk-border)', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={resolveAsset(d.logo)} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </div>
                    <span className="badge" style={{ fontSize: '0.72rem', background: 'var(--vk-primary-light)', color: 'var(--vk-primary-dark)', fontWeight: 600, marginBottom: '0.35rem', borderRadius: '6px' }}>{d.type}</span>
                    <div style={{ fontWeight: 600, color: 'var(--vk-navy)', fontSize: '0.95rem' }}>{d.shortName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--vk-body-text)', fontWeight: 400, marginTop: '0.25rem' }}>{d.headName}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEKSI INTERAKTIF: HIMPUNAN & UKM DI LINGKUNGAN FTI */}
      <section className="section section-dark-alt" id="ormawa-fti" style={{ background: 'var(--vk-surface-alt)' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Keluarga Mahasiswa FTI</div>
            <h2 className="section-title" style={{ color: 'var(--vk-navy)' }}>Himpunan & UKM di FTI UNAND</h2>
            <p className="section-subtitle" style={{ color: 'var(--vk-body-text)' }}>
              Sinergi 3 Himpunan Mahasiswa Jurusan dan 3 Unit Kegiatan Mahasiswa. Klik pada kartu Himpunan atau UKM untuk melihat profil lengkap, naungan jurusan, visi, misi, dan sosial media.
            </p>
            <div className="section-divider"></div>
          </div>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
            <button
              className={`pill-btn ${ormawaFilter === 'all' ? 'active' : ''}`}
              type="button"
              onClick={() => setOrmawaFilter('all')}
            >
              Semua Lembaga (6)
            </button>
            <button
              className={`pill-btn ${ormawaFilter === 'Himpunan' ? 'active' : ''}`}
              type="button"
              onClick={() => setOrmawaFilter('Himpunan')}
            >
              3 Himpunan Mahasiswa
            </button>
            <button
              className={`pill-btn ${ormawaFilter === 'UKM' ? 'active' : ''}`}
              type="button"
              onClick={() => setOrmawaFilter('UKM')}
            >
              3 UKM FTI
            </button>
          </div>

          {/* Ormawa Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {filteredOrmawa.map(o => (
              <div
                key={o.id}
                style={{
                  background: 'var(--vk-card)',
                  border: '1px solid var(--vk-border)',
                  borderRadius: '12px',
                  padding: '1.75rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'transform 200ms ease-out, border-color 200ms ease-out'
                }}
                className="ormawa-interactive-card hover-lift"
                onClick={() => handleOrmawaClick(o)}
              >
                <div style={{ width: '72px', height: '72px', borderRadius: '10px', background: 'var(--vk-surface)', border: '1px solid var(--vk-border)', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <img src={resolveAsset(o.logo)} alt={o.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <span className="badge" style={{ fontSize: '0.72rem', background: 'var(--vk-primary-light)', color: 'var(--vk-primary-dark)', fontWeight: 600, marginBottom: '0.5rem', padding: '0.25rem 0.7rem', borderRadius: '6px' }}>{o.type}</span>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--vk-navy)', marginBottom: '0.35rem' }}>{o.shortName}</h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--vk-primary-dark)', fontWeight: 600, marginBottom: '0.85rem', lineHeight: 1.4 }}>{o.scope}</div>
                <p style={{ fontSize: '0.875rem', color: 'var(--vk-body-text)', fontWeight: 400, lineHeight: 1.65, marginBottom: '1.25rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {o.description}
                </p>
                <div style={{ marginTop: 'auto', width: '100%' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%' }}
                    type="button"
                  >
                    <span>Lihat Profil & Visi Misi</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Member Modal */}
      <MemberModalVismayakriya
        member={selectedMember}
        isOpen={memberModalOpen}
        onClose={() => {
          setMemberModalOpen(false);
          setSelectedMember(null);
        }}
      />
    </div>
  );
}

