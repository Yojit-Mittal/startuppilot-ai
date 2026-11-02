import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/config/env";

const REMEMBER_ME_MAX_AGE = 60 * 60 * 24 * 30;

export async function createClient(options?: { rememberMe?: boolean }) {
  const cookieStore = await cookies();
  const rememberMe = options?.rememberMe ?? cookieStore.get("sp_remember")?.value !== "0";
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = getSupabaseEnv();
  return createServerClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: {
      ...(rememberMe ? { maxAge: REMEMBER_ME_MAX_AGE } : {}),
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll: ((cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options: cookieOptions }) => cookieStore.set(name, value, value ? { ...cookieOptions, maxAge: rememberMe ? REMEMBER_ME_MAX_AGE : undefined } : cookieOptions));
        } catch {
          // Server Components cannot mutate cookies; middleware refreshes them.
        }
      }) satisfies SetAllCookies,
    },
  });
}
