import Link from "next/link";
import { Building2, Users, Briefcase, ImageIcon, Palette, Layers } from "lucide-react";
import { requireAdminContext } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboardPage() {
  const ctx = await requireAdminContext("/admin");
  const supabase = await createSupabaseServerClient();

  let dinasCount = 0;
  let staffCount = 0;
  let prokerCount = 0;
  let albumCount = 0;

  if (supabase && ctx.selectedKabinet) {
    const kid = ctx.selectedKabinet.id;
    const [d, s, p, g] = await Promise.all([
      supabase.from("dinas_biro").select("id", { count: "exact", head: true }).eq("kabinet_id", kid),
      supabase.from("staff").select("id", { count: "exact", head: true }).eq("kabinet_id", kid),
      supabase.from("programs").select("id", { count: "exact", head: true }).eq("kabinet_id", kid),
      supabase.from("gallery_albums").select("id", { count: "exact", head: true }).eq("kabinet_id", kid),
    ]);
    dinasCount = d.count ?? 0;
    staffCount = s.count ?? 0;
    prokerCount = p.count ?? 0;
    albumCount = g.count ?? 0;
  }

  const quickLinks = [
    {
      title: "Kelola Kabinet",
      desc: "Buat kabinet baru, aktifkan, atau arsipkan periode.",
      href: "/admin/kabinet",
      icon: Layers,
    },
    {
      title: "Dinas & Biro",
      desc: `${dinasCount} unit tercatat di kabinet ini.`,
      href: "/admin/dinas",
      icon: Building2,
    },
    {
      title: "Pengurus & Staf",
      desc: `${staffCount} pengurus & staf terdaftar.`,
      href: "/admin/staf",
      icon: Users,
    },
    {
      title: "Program Kerja",
      desc: `${prokerCount} program kerja tersimpan.`,
      href: "/admin/proker",
      icon: Briefcase,
    },
    {
      title: "Galeri Kegiatan",
      desc: `${albumCount} album dokumentasi.`,
      href: "/admin/galeri",
      icon: ImageIcon,
    },
    {
      title: "Pengaturan Tampilan",
      desc: "Ubah warna, font, layout hero, dan bagian beranda.",
      href: "/admin/tampilan",
      icon: Palette,
    },
  ];

  return (
    <AdminShell
      profile={ctx.profile}
      kabinets={ctx.kabinets}
      selectedKabinet={ctx.selectedKabinet}
      isReadOnly={ctx.isReadOnly}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-heading)]">
              Selamat Datang, {ctx.profile.full_name}
            </h1>
            <p className="text-sm text-[var(--color-body)]">
              Mengelola konten untuk{" "}
              <strong>{ctx.selectedKabinet?.nama ?? "Belum ada kabinet"}</strong>
            </p>
          </div>
          {ctx.selectedKabinet && (
            <Badge variant="accent">
              Periode {ctx.selectedKabinet.periode} • {ctx.selectedKabinet.status}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="h-full hover:border-[var(--color-primary)]">
                  <div className="h-10 w-10 rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] flex items-center justify-center mb-3">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-semibold text-[var(--color-heading)] group-hover:text-[var(--color-primary-dark)]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-body)]">
                    {item.desc}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
