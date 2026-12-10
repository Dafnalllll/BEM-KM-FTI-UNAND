import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  canAccessAdminPath,
  getRoleRedirectPath,
  type UserRole,
} from "@/lib/auth/roles";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isProtected =
    pathname.startsWith("/admin") || pathname === "/ganti-password";

  if (!user && isProtected) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isProtected || pathname === "/login")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, must_change_password, is_active")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.is_active) {
      if (isProtected) {
        return NextResponse.redirect(new URL("/login?error=inactive", request.url));
      }
      return response;
    }

    const role = profile.role as UserRole;

    if (profile.must_change_password && pathname !== "/ganti-password") {
      return NextResponse.redirect(new URL("/ganti-password", request.url));
    }

    if (!profile.must_change_password && pathname === "/ganti-password") {
      return NextResponse.redirect(new URL(getRoleRedirectPath(role), request.url));
    }

    if (pathname === "/login") {
      return NextResponse.redirect(new URL(getRoleRedirectPath(role), request.url));
    }

    if (pathname.startsWith("/admin") && !canAccessAdminPath(role, pathname)) {
      return NextResponse.redirect(new URL(getRoleRedirectPath(role), request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/ganti-password"],
};
