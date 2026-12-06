import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { getActiveKabinetBundle } from "@/lib/queries/public";
import { PublicShell } from "@/components/public/PublicShell";
import { OrmawaSection } from "@/components/public/OrmawaSection";

export const metadata: Metadata = {
  title: "Tentang Kabinet",
};

export default async function TentangPage() {
  const bundle = await getActiveKabinetBundle();
  const { kabinet, staff } = bundle;
  const kabinetInti = staff.filter((s) => s.is_kabinet_inti);

  return (
    <PublicShell bundleOverride={bundle}>
      <section
        className="section section-dark-alt"
        style={{ background: "var(--vk-surface-alt)", padding: "4rem 0" }}
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div className="section-tag">Profil Kabinet &bull; {kabinet.periode}</div>
            <h1 className="section-title">{kabinet.nama}</h1>
            <p className="section-subtitle">{kabinet.deskripsi}</p>
            <div className="section-divider" />
          </div>
        </div>
      </section>

      {/* Filosofi Vismayakriya (2-Column Screenshot Layout) */}
      <section className="section section-dark" style={{ padding: "4.5rem 0" }}>
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {kabinet.logo_url && (
              <div className="lg:col-span-5 flex flex-col items-center">
                <div
                  style={{
                    background: "var(--vk-card)",
                    border: "1px solid var(--vk-border)",
                    borderRadius: "16px",
                    padding: "3rem",
                    boxShadow: "0 4px 16px rgba(31, 51, 71, 0.05)",
                  }}
                >
                  <Image
                    src={kabinet.logo_url}
                    alt={`Logo Resmi ${kabinet.nama}`}
                    width={190}
                    height={190}
                    className="object-contain"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-[var(--vk-navy)]">
                  Logo Resmi {kabinet.nama}
                </p>
              </div>
            )}

            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--vk-navy)]">
                Filosofi {kabinet.nama.replace(/^Kabinet\s+/i, "")}
              </h2>
              <p className="text-base text-[var(--vk-body-text)] leading-relaxed">
                {kabinet.filosofi_nama}
              </p>

              <div className="space-y-3">
                {kabinet.filosofi_detail.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      background: "var(--vk-card)",
                      border: "1px solid var(--vk-border)",
                      borderRadius: "12px",
                      padding: "1.25rem",
                    }}
                  >
                    <h3 className="font-bold text-base text-[var(--vk-navy)] mb-1">
                      {item.element}
                    </h3>
                    <p className="text-sm text-[var(--vk-body-text)] leading-relaxed">
                      {item.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section
        className="section section-dark-alt"
        style={{ background: "var(--vk-surface-alt)", padding: "4.5rem 0" }}
      >
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div
            className="lg:col-span-5"
            style={{
              background: "var(--vk-card)",
              border: "1px solid var(--vk-border)",
              borderRadius: "12px",
              padding: "2rem",
            }}
          >
            <span className="badge badge-status-ongoing">Visi Kabinet</span>
            <h2 className="mt-3 text-xl font-bold text-[var(--vk-navy)]">
              Arah Gerak
            </h2>
            <p className="mt-3 text-base text-[var(--vk-body-text)] leading-relaxed">
              &ldquo;{kabinet.visi}&rdquo;
            </p>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold text-[var(--vk-navy)]">
              Misi Kabinet
            </h2>
            {kabinet.misi.map((m, i) => (
              <div
                key={i}
                style={{
                  background: "var(--vk-card)",
                  border: "1px solid var(--vk-border)",
                  borderRadius: "12px",
                  padding: "1.25rem",
                  display: "flex",
                  gap: "0.85rem",
                  alignItems: "flex-start",
                }}
              >
                <CheckCircle2 className="h-5 w-5 text-[var(--vk-soft-blue)] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-[var(--vk-navy)]">{m.title}</h3>
                  <p className="mt-1 text-sm text-[var(--vk-body-text)]">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pimpinan Inti */}
      {kabinetInti.length > 0 && (
        <section className="section section-dark" style={{ padding: "4.5rem 0" }}>
          <div className="container space-y-8">
            <div className="section-header" style={{ marginBottom: "2rem" }}>
              <div className="section-tag">Pimpinan Harian</div>
              <h2 className="section-title">Kabinet Inti</h2>
              <div className="section-divider" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {kabinetInti.map((person) => (
                <div
                  key={person.id}
                  style={{
                    background: "var(--vk-card)",
                    border: "1px solid var(--vk-border)",
                    borderRadius: "12px",
                    padding: "1.5rem",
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
                  <h3 className="font-bold text-sm text-[var(--vk-navy)]">
                    {person.nama}
                  </h3>
                  <p className="text-xs font-medium text-[var(--vk-primary-dark)] mt-1">
                    {person.jabatan}
                  </p>
                  <p className="text-xs text-[var(--vk-body-text)] mt-0.5">
                    {person.jurusan}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Himpunan & UKM */}
      <OrmawaSection />
    </PublicShell>
  );
}
