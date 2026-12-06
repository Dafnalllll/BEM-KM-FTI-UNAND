export type UserRole =
  | "SUPER_ADMIN"
  | "EDITOR_KONTEN"
  | "ASPIRASI_VIEWER"
  | "INTERNAL";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  dinas_id: string | null;
  must_change_password: boolean;
  is_active: boolean;
}

export function getRoleRedirectPath(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
    case "EDITOR_KONTEN":
      return "/admin";
    case "ASPIRASI_VIEWER":
      return "/admin/aspirasi";
    case "INTERNAL":
      return "/admin/kalender";
    default:
      return "/admin";
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super Admin";
    case "EDITOR_KONTEN":
      return "Editor Konten";
    case "ASPIRASI_VIEWER":
      return "Pengelola Aspirasi";
    case "INTERNAL":
      return "Pengurus Internal";
  }
}

export function canAccessAdminPath(role: UserRole, pathname: string): boolean {
  if (role === "SUPER_ADMIN") return true;

  const clean = pathname.replace(/\/+$/, "") || "/admin";

  if (role === "EDITOR_KONTEN") {
    if (clean === "/admin") return true;
    const allowed = [
      "/admin/tentang",
      "/admin/organisasi",
      "/admin/dinas",
      "/admin/staf",
      "/admin/proker",
      "/admin/galeri",
      "/admin/menu",
      "/admin/pengaturan",
      "/admin/tampilan",
      "/admin/kabinet",
    ];
    return allowed.some((p) => clean === p || clean.startsWith(`${p}/`));
  }

  if (role === "ASPIRASI_VIEWER") {
    return clean === "/admin/aspirasi" || clean.startsWith("/admin/aspirasi/");
  }

  if (role === "INTERNAL") {
    return clean === "/admin/kalender" || clean.startsWith("/admin/kalender/");
  }

  return false;
}
