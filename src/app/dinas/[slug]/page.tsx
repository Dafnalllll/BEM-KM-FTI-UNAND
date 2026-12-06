import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Users } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getActiveKabinetBundle();
  const unit = bundle.dinas.find((d) => d.slug === slug);
  return {
    title: unit ? `${unit.jenis} ${unit.nama_singkat}` : "Detail Dinas",
  };
}

export default async function DinasDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getActiveKabinetBundle();
  const { dinas, staff, programs } = bundle;

  const unit = dinas.find((d) => d.slug === slug);
  if (!unit) notFound();

  const unitStaff = staff.filter((s) => s.dinas_id === unit.id);
  const leaders = unitStaff.filter((s) =>
    /kepala|sekretaris|wakil/i.test(s.jabatan)
  );
  const members = unitStaff.filter(
    (s) => !/kepala|sekretaris|wakil/i.test(s.jabatan)
  );
  const unitPrograms = programs.filter((p) => p.dinas_id === unit.id);

  return (
    <PublicShell bundleOverride={bundle}>
      <section
        className="section section-dark-alt"
        style={{ background: "var(--vk-surface-alt)", padding: "3.5rem 0" }}
      >
        <div className="container space-y-6">
          <Link
            href="/dinas"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--vk-primary-dark)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dinas &amp; Biro
          </Link>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            {unit.ikon_url && (
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "14px",
                  background: "var(--vk-card)",
                  border: "1px solid var(--vk-border)",
                  padding: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Image
                  src={unit.ikon_url}
                  alt={unit.nama_singkat}
                  width={64}
                  height={64}
                  className="h-14 w-14 object-contain"
                />
              </div>
            )}
            <div className="space-y-2">
              <span className="badge badge-status-ongoing">{unit.jenis}</span>
              <h1 className="text-3xl sm:text-4xl font-bold text-[var(--vk-navy)]">
                {unit.nama_singkat} — {unit.nama}
              </h1>
              <p className="text-base text-[var(--vk-body-text)] max-w-3xl">
                {unit.deskripsi || unit.subjudul}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-dark" style={{ padding: "3.5rem 0" }}>
        <div className="container space-y-12">
          {(unit.visi || unit.misi.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {unit.visi && (
                <div
                  className="lg:col-span-5"
                  style={{
                    background: "var(--vk-card)",
                    border: "1px solid var(--vk-border)",
                    borderRadius: "12px",
                    padding: "1.75rem",
                  }}
                >
                  <span className="badge badge-status-ongoing">Visi</span>
                  <p className="mt-3 text-sm sm:text-base text-[var(--vk-navy)] leading-relaxed">
                    &ldquo;{unit.visi}&rdquo;
                  </p>
                </div>
              )}
              {unit.misi.length > 0 && (
                <div
                  className="lg:col-span-7 space-y-3"
                  style={{
                    background: "var(--vk-card)",
                    border: "1px solid var(--vk-border)",
                    borderRadius: "12px",
                    padding: "1.75rem",
                  }}
                >
                  <span className="badge badge-status-ongoing">Misi</span>
                  <ul className="space-y-2.5">
                    {unit.misi.map((m, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-[var(--vk-body-text)]"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[var(--vk-soft-blue)] shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Pimpinan */}
          {leaders.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[var(--vk-navy)]">
                Pimpinan {unit.jenis} {unit.nama_singkat}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {leaders.map((person) => (
                  <div
                    key={person.id}
                    style={{
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.75rem",
                      textAlign: "center",
                    }}
                  >
                    <div
                      className="relative mx-auto h-24 w-24 overflow-hidden rounded-full mb-3"
                      style={{
                        border: "2px solid var(--vk-soft-blue)",
                        background: "var(--vk-surface)",
                      }}
                    >
                      {person.foto_url && (
                        <Image
                          src={person.foto_url}
                          alt={person.nama}
                          fill
                          className="object-cover object-top"
                        />
                      )}
                    </div>
                    <h3 className="font-bold text-base text-[var(--vk-navy)]">
                      {person.nama}
                    </h3>
                    <p className="text-xs font-medium text-[var(--vk-primary-dark)] mt-1">
                      {person.jabatan}
                    </p>
                    <p className="text-xs text-[var(--vk-body-text)] mt-1">
                      {person.jurusan}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fungsionaris & Staf */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--vk-navy)]">
              Fungsionaris &amp; Staf
            </h2>

            {unitStaff.length === 0 ? (
              <div
                style={{
                  background: "var(--vk-card)",
                  border: "1px solid var(--vk-border)",
                  borderRadius: "12px",
                  padding: "2.5rem",
                  textAlign: "center",
                }}
              >
                <Users className="h-8 w-8 mx-auto text-[var(--vk-soft-blue)] mb-2" />
                <p className="text-sm text-[var(--vk-body-text)]">
                  Data staf untuk {unit.jenis} {unit.nama_singkat} belum ditambahkan.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {(members.length > 0 ? members : unitStaff).map((person) => (
                  <div
                    key={person.id}
                    style={{
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.25rem 0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div
                      className="relative mx-auto h-20 w-20 overflow-hidden rounded-full mb-3"
                      style={{
                        border: "2px solid var(--vk-soft-blue)",
                        background: "var(--vk-surface)",
                      }}
                    >
                      {person.foto_url && (
                        <Image
                          src={person.foto_url}
                          alt={person.nama}
                          fill
                          className="object-cover object-top"
                        />
                      )}
                    </div>
                    <h3 className="font-bold text-sm text-[var(--vk-navy)] leading-snug">
                      {person.nama}
                    </h3>
                    <p className="text-xs text-[var(--vk-primary-dark)] mt-1">
                      {person.jabatan}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Program Kerja */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--vk-navy)]">
              Program Kerja {unit.nama_singkat}
            </h2>
            {unitPrograms.length === 0 ? (
              <p className="text-sm text-[var(--vk-body-text)]">
                Belum ada program kerja yang tercatat untuk unit ini.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {unitPrograms.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.5rem",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge badge-status-ongoing">{p.status}</span>
                      <span className="text-xs text-[var(--vk-body-text)]">
                        {p.tanggal}
                      </span>
                    </div>
                    <h3 className="font-bold text-[var(--vk-navy)]">{p.nama}</h3>
                    <p className="mt-2 text-sm text-[var(--vk-body-text)]">
                      {p.deskripsi}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
