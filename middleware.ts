import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { getSupabaseEnv } from "@/config/env";
import { SecurityService } from "@/services/system/security-service";

const protectedPrefixes = ["/dashboard", "/admin", "/app", "/settings", "/projects"];
const REMEMBER_ME_MAX_AGE = 60 * 60 * 24 * 30;
const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const isProtectedRoute = protectedPrefixes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

  const limit = SecurityService.rateLimit(rateLimitKey(request), pathname.startsWith("/api") ? 60 : 180);
  if (!limit.allowed) {
    return withSecurityHeaders(NextResponse.json({ error: "Too many requests" }, { status: 429 }), limit);
  }

  if (unsafeMethods.has(request.method) && !hasBearerAuth(request) && !SecurityService.isTrustedOrigin(request.url, request.headers.get("origin"))) {
    return withSecurityHeaders(NextResponse.json({ error: "Invalid request origin" }, { status: 403 }), limit);
  }

  if (pathname === "/auth/callback") {
    return withSecurityHeaders(response, limit);
  }

  if (!isProtectedRoute) {
    return withSecurityHeaders(response, limit);
  }

  if (!hasSessionCookie(request)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(`${pathname}${request.nextUrl.search}`)}`;
    return withSecurityHeaders(NextResponse.redirect(loginUrl), limit);
  }

  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = getSupabaseEnv();
  const supabase = createServerClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: ((cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        const rememberMe = request.cookies.get("sp_remember")?.value !== "0";
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, value ? { ...options, maxAge: rememberMe ? REMEMBER_ME_MAX_AGE : undefined } : options));
        applySecurityHeaders(response, limit);
      }) satisfies SetAllCookies,
    },
  });

  // Protected routes validate the supplied session before rendering user data.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(`${pathname}${request.nextUrl.search}`)}`;
    return withSecurityHeaders(NextResponse.redirect(loginUrl), limit);
  }

  return withSecurityHeaders(response, limit);
}

function withSecurityHeaders(response: NextResponse, rateLimit: ReturnType<typeof SecurityService.rateLimit>) {
  applySecurityHeaders(response, rateLimit);
  return response;
}

function applySecurityHeaders(response: NextResponse, rateLimit: ReturnType<typeof SecurityService.rateLimit>) {
  Object.entries(SecurityService.headers()).forEach(([key, value]) => response.headers.set(key, value));
  response.headers.set("X-RateLimit-Remaining", rateLimit.remaining.toString());
  response.headers.set("X-RateLimit-Reset", Math.ceil(rateLimit.resetAt / 1000).toString());
}

function rateLimitKey(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip");
  return `${forwardedFor ?? realIp ?? "local"}:${request.nextUrl.pathname}`;
}

function hasBearerAuth(request: NextRequest) {
  return /^Bearer\s+\S+/i.test(request.headers.get("authorization") ?? "");
}

function hasSessionCookie(request: NextRequest) {
  return request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
