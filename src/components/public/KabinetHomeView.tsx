import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, MessageSquarePlus, Building2, CheckCircle2, Sparkles } from "lucide-react";
import type { KabinetBundle } from "@/lib/queries/public";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function KabinetHomeView({
  bundle,
  basePath = "",
}: {
  bundle: KabinetBundle;
  basePath?: string;
}) {
  const { kabinet, theme, dinas, staff, programs, gallery } = bundle;
  const kabinetInti = staff.filter((s) => s.is_kabinet_inti);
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
      {/* HERO SECTION */}
      {heroStyle === "Split dua kolom" ? (
        <section className="py-16 lg:py-24 bg-[var(--color-page-bg)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-fade-in">
              <Badge variant="accent">
                Periode {kabinet.periode} • FTI Universitas Andalas
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-[var(--color-heading)]">
                {kabinet.nama}
              </h1>
              <p className="text-base sm:text-lg text-[var(--color-body)] leading-relaxed">
                {kabinet.tagline || kabinet.deskripsi}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/layanan/aspirasi"
                  className="cms-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  Sampaikan Aspirasi
                </Link>
                <Link
                  href={`${basePath}/tentang`}
                  className="cms-btn-outline inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                >
                  Kenali Kabinet
                  <ArrowRight className="h-4 w-4" />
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
          className="py-20 lg:py-28 text-white"
          style={{ backgroundColor: "var(--color-heading)" }}
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-6 animate-fade-in">
            <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-medium tracking-wide">
              BEM KM FTI Universitas Andalas • {kabinet.periode}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {kabinet.nama}
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl mx-auto">
              {kabinet.tagline || kabinet.deskripsi}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/layanan/aspirasi"
                className="cms-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
              >
                <MessageSquarePlus className="h-4 w-4" />
                Sampaikan Aspirasi
              </Link>
              <Link
                href="/layanan/kalender"
                className="inline-flex items-center gap-2 rounded-[var(--radius-btn)] border border-white/30 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                <Calendar className="h-4 w-4" />
                Kalender FTI
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden py-24 sm:py-32 lg:py-36">
          {kabinet.hero_image_url && (
            <Image
              src={kabinet.hero_image_url}
              alt={kabinet.nama}
              fill
              priority
              className="object-cover object-center"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: "#1F3347",
              opacity: kabinet.hero_image_url ? overlayOpacity : 0.92,
            }}
          />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-6 animate-fade-in">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#E3B873]" />
                BEM KM FTI Universitas Andalas • Periode {kabinet.periode}
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                {kabinet.nama}
              </h1>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                {kabinet.tagline || kabinet.deskripsi}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/layanan/aspirasi"
                  className="cms-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  Sampaikan Aspirasi
                </Link>
                <Link
                  href={`${basePath}/tentang`}
                  className="inline-flex items-center gap-2 rounded-[var(--radius-btn)] border border-white/35 bg-white/10 px-5 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors"
                >
                  Tentang Kabinet
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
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

        if (sec.key === "stats" || sec.key === "statistik") {
          return (
            <section key={sec.key} className={`${bgClass} py-12 border-b border-[var(--color-card-border)]`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {kabinet.stats.map((st, i) => (
                    <Card
                      key={i}
                      cardStyle={theme.card_style}
                      className="text-center py-6"
                    >
                      <p className="text-3xl sm:text-4xl font-bold text-[var(--color-primary-dark)]">
                        {st.number}
                        {st.suffix}
                      </p>
                      <p className="mt-1 text-xs font-semibold tracking-wider text-[var(--color-body)] uppercase">
                        {st.label}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.key === "leaders" || sec.key === "visi_misi" || sec.key === "values") {
          return (
            <section key={sec.key} className={`${bgClass} py-16 lg:py-20`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <Badge variant="accent">Visi Kabinet</Badge>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-heading)]">
                      Arah Gerak &amp; Komitmen Kami
                    </h2>
                    <Card cardStyle={theme.card_style}>
                      <p className="text-base font-medium text-[var(--color-heading)] leading-relaxed">
                        &ldquo;{kabinet.visi}&rdquo;
                      </p>
                    </Card>
                    <Link
                      href={`${basePath}/tentang`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-dark)] hover:underline"
                    >
                      Baca filosofi &amp; profil lengkap
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="text-lg font-semibold text-[var(--color-heading)]">
                      Misi Utama
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                      {kabinet.misi.map((m, i) => (
                        <Card key={i} cardStyle={theme.card_style} className="flex gap-4 items-start">
                          <div className="rounded-lg bg-[var(--color-primary-light)] p-2 text-[var(--color-primary-dark)] shrink-0">
                            <CheckCircle2 className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-[var(--color-heading)]">
                              {m.title}
                            </h4>
                            <p className="mt-1 text-sm text-[var(--color-body)] leading-relaxed">
                              {m.desc}
                            </p>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Kabinet Inti Preview */}
                {kabinetInti.length > 0 && (
                  <div className="mt-14 pt-10 border-t border-[var(--color-card-border)]">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-[var(--color-heading)]">
                          Pimpinan Inti Kabinet
                        </h3>
                        <p className="text-sm text-[var(--color-body)]">
                          Pengurus harian BEM KM FTI Universitas Andalas
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {kabinetInti.slice(0, 4).map((person) => (
                        <Card key={person.id} cardStyle={theme.card_style} className="p-4 text-center">
                          <div className="relative mx-auto h-36 w-36 overflow-hidden rounded-xl bg-[var(--color-alt-bg)] mb-3">
                            {person.foto_url ? (
                              <Image
                                src={person.foto_url}
                                alt={person.nama}
                                fill
                                className="object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm font-semibold text-[var(--color-primary-dark)]">
                                {person.nama.slice(0, 2)}
                              </div>
                            )}
                          </div>
                          <h4 className="font-semibold text-sm text-[var(--color-heading)]">
                            {person.nama}
                          </h4>
                          <p className="text-xs font-medium text-[var(--color-primary-dark)] mt-0.5">
                            {person.jabatan}
                          </p>
                          <p className="text-xs text-[var(--color-body)] mt-0.5">
                            {person.jurusan}
                          </p>
                        </Card>
                      ))}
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
                      <Card key={p.id} cardStyle={theme.card_style} className="flex flex-col justify-between">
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
