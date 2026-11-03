import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { getSupabaseEnv } from "@/config/env";
import { syncAuthUser } from "@/lib/auth/user-sync";
import { getSafePostAuthPath } from "@/lib/auth/redirects";

function loginErrorRedirect(origin: string, message: string) {
  const loginUrl = new URL("/login", origin);
  loginUrl.searchParams.set("error", message);
  return NextResponse.redirect(loginUrl);
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafePostAuthPath(searchParams.get("next"));
  const errorDescription = searchParams.get("error_description");
  if (errorDescription) {
    return loginErrorRedirect(origin, "Authentication could not be completed. Please try again.");
  }

  const response = NextResponse.redirect(new URL(next, origin));
  if (!code) {
    return loginErrorRedirect(origin, "The authentication response was incomplete. Please try again.");
  }

  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = getSupabaseEnv();
  const supabase = createServerClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: ((cookiesToSet) => cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))) satisfies SetAllCookies,
    },
  });
  let { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error && (error.message === "fetch failed" || (error as Error & { cause?: unknown }).cause)) {
    console.warn("Retrying the Supabase authentication code exchange after a network failure.");
    // Short pause and retry once in case of transient network drop
    await new Promise((res) => setTimeout(res, 500));
    const retryResult = await supabase.auth.exchangeCodeForSession(code);
    data = retryResult.data;
    error = retryResult.error;
  }

  if (error || !data.user || !data.session) {
    console.error("Supabase auth callback exchange failed", { message: error?.message });
    return loginErrorRedirect(origin, "Authentication could not be completed. Please try again.");
  }

  try {
    await syncAuthUser(data.user);
  } catch {
    console.error("Failed to sync the authenticated user into the application profile.");
    return loginErrorRedirect(origin, "Your session was created, but your profile could not be prepared. Please try signing in again.");
  }
  return response;
}
