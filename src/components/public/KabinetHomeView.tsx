import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  MessageSquarePlus,
  Building2,
  Sparkles,
  Share2,
  Cpu,
  HeartHandshake,
} from "lucide-react";
import type { KabinetBundle } from "@/lib/queries/public";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CORE_VALUES = [
  {
    key: "inspirasi",
    title: "Inspiratif",
    desc: "Menjadi pemantik semangat berkarya, menebar nilai positif, dan menggerakkan perubahan nyata di kampus.",
    icon: Sparkles,
  },
  {
    key: "kolaborasi",
    title: "Sinergis",
    desc: "Merajut potensi seluruh civitas akademika, ormawa, dan mitra eksternal dalam satu ikatan harmoni.",
    icon: Share2,
  },
  {
    key: "inovasi",
    title: "Inovatif",
    desc: "Berani keluar dari zona nyaman, memanfaatkan teknologi mutakhir untuk efisiensi dan terobosan ke depan.",
    icon: Cpu,
  },
  {
    key: "integritas",
    title: "Progresif",
    desc: "Bergerak maju secara konsisten, berlandaskan integritas moral, transparansi, dan empati sosial.",
    icon: HeartHandshake,
  },
];

export function KabinetHomeView({
  bundle,
  basePath = "",
}: {
  bundle: KabinetBundle;
  basePath?: string;
}) {
  const { kabinet, theme, dinas, staff, programs, gallery } = bundle;
  const kabinetInti = staff.filter((s) => s.is_kabinet_inti);
  const governor = kabinetInti[0];
  const viceGovernor = kabinetInti[1];
  const featuredPrograms = programs.filter((p) => p.is_featured).slice(0, 6);
  const previewPrograms =
    featuredPrograms.length > 0 ? featuredPrograms : programs.slice(0, 6);
  const previewPhotos = gallery.flatMap((g) => g.photos).slice(0, 6);

  const enabledSections = [...(theme.sections_config ?? [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const heroStyle = theme.hero_style || "Foto penuh dengan overlay";
  const overlayOpacity = theme.overlay_opacity ?? 0.55;

  return (
    <div>
      {/* HERO SECTION (Restored Centered Full-Bleed Vismayakriya Design) */}
      {heroStyle === "Split dua kolom" ? (
        <section className="py-16 lg:py-24 bg-[var(--color-page-bg)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-fade-in">
              <Badge variant="accent">
                FTI • Universitas Andalas • {kabinet.periode}
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-[var(--color-heading)]">
                BEM KM FTI — {kabinet.nama}
              </h1>
              <p className="text-base sm:text-lg text-[var(--color-body)] leading-relaxed">
                {kabinet.tagline || kabinet.deskripsi}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#quick-intro"
                  className="cms-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-medium"
                >
                  Jelajahi Kabinet
                </a>
                <Link
                  href={`${basePath}/tentang`}
                  className="cms-btn-outline inline-flex items-center gap-2 px-6 py-3 text-sm font-medium"
                >
                  Kenali Kami
                </Link>
              </div>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-base)] border border-[var(--color-card-border)] shadow-sm">
              {kabinet.hero_image_url ? (
                <Image
                  src={kabinet.hero_image_url}
                  alt={kabinet.nama}
                  fill
                  priority
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] font-semibold">
                  {kabinet.nama}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : heroStyle === "Warna polos" ? (
        <section
          className="min-h-[82vh] flex items-center justify-center py-20 text-white"
          style={{ backgroundColor: "var(--color-heading)" }}
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-6 animate-fade-in">
            <span className="inline-block rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase">
              FTI • Universitas Andalas
            </span>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
              BEM KM FTI
              <span className="block mt-1 text-[#BFD6EC]">
                {kabinet.nama.replace(/^Kabinet\s+/i, "").toUpperCase()}
              </span>
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl mx-auto">
              {kabinet.tagline || kabinet.deskripsi}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href="#quick-intro"
                className="cms-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-medium"
              >
                Jelajahi Kabinet
              </a>
              <Link
                href={`${basePath}/tentang`}
                className="inline-flex items-center gap-2 rounded-[var(--radius-btn)] border border-white/35 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors"
              >
                Kenali Kami
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#1F3347]">
          {kabinet.hero_image_url && (
            <Image
              src={kabinet.hero_image_url}
              alt={kabinet.nama}
              fill
              priority
              className="object-cover object-[center_55%]"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(31, 51, 71, ${Math.max(
                0.25,
                overlayOpacity - 0.2
              )}) 0%, rgba(31, 51, 71, ${Math.min(
                0.9,
                overlayOpacity + 0.1
              )}) 100%)`,
            }}
          />
          <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center py-24 space-y-6 animate-fade-in">
            <span className="inline-block rounded-full bg-[#DCE8F4]/20 border border-[#BFD6EC]/50 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-white">
              FTI • Universitas Andalas
            </span>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
              BEM KM FTI
              <span className="block mt-1 text-[#BFD6EC]">
                {kabinet.nama.replace(/^Kabinet\s+/i, "").toUpperCase()}
              </span>
            </h1>
            {(kabinet.tagline || kabinet.deskripsi) && (
              <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl mx-auto">
                {kabinet.tagline || kabinet.deskripsi}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href="#quick-intro"
                className="cms-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-medium"
              >
                Jelajahi Kabinet
              </a>
              <Link
                href={`${basePath}/tentang`}
                className="inline-flex items-center gap-2 rounded-[var(--radius-btn)] border border-white/40 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors"
              >
                Kenali Kami
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* RENDER CONFIGURED SECTIONS */}
      {enabledSections.map((sec, idx) => {
        const isAlt = idx % 2 === 1;
        const bgClass = isAlt
          ? "bg-[var(--color-alt-bg)]"
          : "bg-[var(--color-page-bg)]";

        if (sec.key === "values") {
          return (
            <section
              key={sec.key}
              id="quick-intro"
              className={`${bgClass} py-16 lg:py-20`}
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
                  <Badge variant="accent">Nilai Pokok &amp; Karakter</Badge>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                    {kabinet.nama}
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                    {kabinet.deskripsi}
                  </p>
                  <div
                    className="w-16 h-1 mx-auto rounded-full"
                    style={{ backgroundColor: "var(--color-accent)" }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {CORE_VALUES.map((val) => {
                    const Icon = val.icon;
                    return (
                      <Card
                        key={val.key}
                        cardStyle={theme.card_style}
                        className="text-center space-y-3 hover:-translate-y-0.5"
                      >
                        <div className="mx-auto h-12 w-12 rounded-xl bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] flex items-center justify-center">
                          <Icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold text-[var(--color-heading)]">
                          {val.title}
                        </h3>
                        <p className="text-sm text-[var(--color-body)] leading-relaxed">
                          {val.desc}
                        </p>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "stats" || sec.key === "statistik") {
          return (
            <section
              key={sec.key}
              className={`${bgClass} py-10 border-y border-[var(--color-card-border)]`}
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
                  {kabinet.stats.map((st, i) => (
                    <div key={i} className="py-2">
                      <p className="text-3xl sm:text-4xl font-bold text-[var(--color-primary-dark)]">
                        {st.number}
                        {st.suffix}
                      </p>
                      <p className="mt-1 text-xs font-semibold tracking-wider text-[var(--color-body)] uppercase">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "leaders" || sec.key === "visi_misi") {
          return (
            <section key={sec.key} className={`${bgClass} py-16 lg:py-20`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
                <div className="text-center max-w-2xl mx-auto space-y-3">
                  <Badge variant="accent">Pimpinan Eksekutif</Badge>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                    Kata Sambutan Pimpinan
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--color-body)]">
                    Pesan dan komitmen pergerakan dari Gubernur dan Wakil Gubernur Mahasiswa BEM KM FTI UNAND Periode {kabinet.periode}.
                  </p>
                  <div
                    className="w-16 h-1 mx-auto rounded-full"
                    style={{ backgroundColor: "var(--color-accent)" }}
                  />
                </div>

                {governor && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-7 space-y-4">
                      <h3 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                        {governor.nama}
                      </h3>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-dark)]">
                        {governor.jabatan} • {governor.jurusan}
                      </p>
                      <div
                        className="w-16 h-0.5 rounded-full"
                        style={{ backgroundColor: "var(--color-accent)" }}
                      />
                      <p className="font-semibold text-[var(--color-heading)]">
                        Assalamualaikum Warahmatullahi Wabarakatuh
                      </p>
                      <blockquote className="border-l-4 border-[var(--color-primary)] pl-4 text-sm text-[var(--color-body)] space-y-0.5 italic">
                        <p>&ldquo;Hidup Mahasiswa&rdquo;</p>
                        <p>&ldquo;Hidup Rakyat Indonesia&rdquo;</p>
                        <p>&ldquo;Hidup Perempuan Indonesia&rdquo;</p>
                        <p>&ldquo;Hidup FTI&rdquo;</p>
                      </blockquote>
                      <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                        {kabinet.visi}
                      </p>
                    </div>
                    <div className="lg:col-span-5 flex justify-center">
                      {governor.foto_url && (
                        <div className="relative h-80 w-72 overflow-hidden rounded-2xl">
                          <Image
                            src={governor.foto_url}
                            alt={governor.nama}
                            fill
                            className="object-contain object-bottom drop-shadow-md"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {viceGovernor && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-6 border-t border-[var(--color-card-border)]">
                    <div className="lg:col-span-5 flex justify-center order-2 lg:order-1">
                      {viceGovernor.foto_url && (
                        <div className="relative h-80 w-72 overflow-hidden rounded-2xl">
                          <Image
                            src={viceGovernor.foto_url}
                            alt={viceGovernor.nama}
                            fill
                            className="object-contain object-bottom drop-shadow-md"
                          />
                        </div>
                      )}
                    </div>
                    <div className="lg:col-span-7 space-y-4 order-1 lg:order-2">
                      <h3 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                        {viceGovernor.nama}
                      </h3>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-dark)]">
                        {viceGovernor.jabatan} • {viceGovernor.jurusan}
                      </p>
                      <div
                        className="w-16 h-0.5 rounded-full"
                        style={{ backgroundColor: "var(--color-accent)" }}
                      />
                      <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                        {kabinet.misi[0]?.desc || kabinet.tagline}
                      </p>
                      <Link
                        href={`${basePath}/tentang`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
                      >
                        Baca profil &amp; filosofi lengkap
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.key === "ormawa" || sec.key === "dinas_preview") {
          return (
            <section key={sec.key} className={`${bgClass} py-16 lg:py-20`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <Badge>Struktur Organisasi</Badge>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                      Dinas &amp; Biro Kabinet
                    </h2>
                    <p className="mt-1 text-sm text-[var(--color-body)]">
                      Unit kerja yang menggerakkan pelayanan, advokasi, dan inovasi di FTI UNAND.
                    </p>
                  </div>
                  <Link
                    href="/dinas"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
                  >
                    Lihat semua dinas &amp; biro
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {dinas.slice(0, 6).map((d) => (
                    <Link key={d.id} href={`/dinas/${d.slug}`} className="group block">
                      <Card
                        cardStyle={theme.card_style}
                        className="h-full hover:border-[var(--color-primary)] hover:-translate-y-0.5"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="h-12 w-12 rounded-xl bg-[var(--color-primary-light)] p-2 shrink-0 flex items-center justify-center overflow-hidden">
                            {d.ikon_url ? (
                              <Image
                                src={d.ikon_url}
                                alt={d.nama_singkat}
                                width={40}
                                height={40}
                                className="h-9 w-9 object-contain"
                              />
                            ) : (
                              <Building2 className="h-5 w-5 text-[var(--color-primary-dark)]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Badge variant="outline" className="mb-1">
                              {d.jenis}
                            </Badge>
                            <h3 className="font-semibold text-[var(--color-heading)] group-hover:text-[var(--color-primary-dark)] transition-colors">
                              {d.nama_singkat} — {d.nama}
                            </h3>
                          </div>
                        </div>
                        <p className="mt-3 text-sm text-[var(--color-body)] line-clamp-2 leading-relaxed">
                          {d.subjudul || d.deskripsi}
                        </p>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "proker" || sec.key === "proker_preview") {
          return (
            <section key={sec.key} className={`${bgClass} py-16 lg:py-20`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <Badge>Program Unggulan</Badge>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                      Program Kerja Kabinet
                    </h2>
                    <p className="mt-1 text-sm text-[var(--color-body)]">
                      Agenda kerja nyata untuk mahasiswa Fakultas Teknologi Informasi.
                    </p>
                  </div>
                  <Link
                    href="/program-kerja"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
                  >
                    Lihat semua program kerja
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {previewPrograms.length === 0 ? (
                  <Card cardStyle={theme.card_style} className="text-center py-10">
                    <p className="text-sm text-[var(--color-body)]">
                      Belum ada program kerja yang dipublikasikan.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {previewPrograms.map((p) => (
                      <Card
                        key={p.id}
                        cardStyle={theme.card_style}
                        className="flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <Badge variant="default">{p.dinas_nama}</Badge>
                            <Badge
                              variant={
                                p.status === "Terlaksana"
                                  ? "success"
                                  : p.status === "Berjalan"
                                  ? "accent"
                                  : "outline"
                              }
                            >
                              {p.status}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-[var(--color-heading)]">
                            {p.nama}
                          </h3>
                          <p className="mt-2 text-sm text-[var(--color-body)] line-clamp-3 leading-relaxed">
                            {p.deskripsi}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-[var(--color-card-border)] flex items-center justify-between text-xs text-[var(--color-body)]">
                          <span>{p.tanggal || "Jadwal menyusul"}</span>
                          <span>{p.lokasi || "FTI UNAND"}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.key === "galeri" || sec.key === "galeri_preview") {
          return (
            <section key={sec.key} className={`${bgClass} py-16 lg:py-20`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <Badge>Dokumentasi</Badge>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                      Galeri Kegiatan
                    </h2>
                    <p className="mt-1 text-sm text-[var(--color-body)]">
                      Momen kebersamaan dan pengabdian mahasiswa FTI UNAND.
                    </p>
                  </div>
                  <Link
                    href="/galeri"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
                  >
                    Buka galeri lengkap
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {previewPhotos.length === 0 ? (
                  <Card cardStyle={theme.card_style} className="text-center py-10">
                    <p className="text-sm text-[var(--color-body)]">
                      Belum ada foto dokumentasi yang dipublikasikan.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {previewPhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative aspect-[16/10] overflow-hidden rounded-[var(--radius-base)] border border-[var(--color-card-border)] bg-[var(--color-card-bg)]"
                      >
                        <Image
                          src={photo.image_url}
                          alt={photo.caption || "Dokumentasi BEM KM FTI"}
                          fill
                          className="object-cover transition-transform duration-200 group-hover:scale-103"
                        />
                        {photo.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-[#1F3347]/75 px-3 py-2 text-xs text-white">
                            {photo.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.key === "aspirasi" || sec.key === "layanan_cta") {
          return (
            <section key={sec.key} className={`${bgClass} py-16 lg:py-20`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Card
                  cardStyle={theme.card_style}
                  className="p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-7 space-y-3">
                    <Badge variant="accent">Layanan Mahasiswa FTI</Badge>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                      Punya Aspirasi atau Ingin Cek Agenda Fakultas?
                    </h2>
                    <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                      Sampaikan keluhan, saran, atau aspirasi akademik secara aman dan pantau progres penanganannya menggunakan kode pelacakan.
                    </p>
                  </div>
                  <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
                    <Link
                      href="/layanan/aspirasi"
                      className="cms-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      Sampaikan Aspirasi
                    </Link>
                    <Link
                      href="/layanan/kalender"
                      className="cms-btn-outline inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                    >
                      <Calendar className="h-4 w-4" />
                      Kalender FTI
                    </Link>
                  </div>
                </Card>
              </div>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}
