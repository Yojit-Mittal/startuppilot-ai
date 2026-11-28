"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import { syncAuthUser } from "@/lib/auth/user-sync";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signupSchema } from "@/lib/auth/validation";

export type AuthActionResult = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  requiresVerification?: boolean;
};

function validationResult(error: { flatten: () => { fieldErrors: Record<string, string[]> } }): AuthActionResult {
  const fields = error.flatten().fieldErrors;
  return { success: false, fieldErrors: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value?.[0] ?? "Invalid value"])) };
}

async function getOrigin() {
  const requestHeaders = await headers();
  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL;
  if (configuredOrigin) return configuredOrigin.replace(/\/$/, "");

  const origin = requestHeaders.get("origin");
  if (origin) return origin;

  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!host) throw new Error("The application URL is not configured.");

  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  return `${protocol}://${host}`;
}

export async function signupAction(input: unknown): Promise<AuthActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) return validationResult(parsed.error);
  const { fullName, email, password } = parsed.data;
  try {
    const supabase = await createClient({ rememberMe: true });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${await getOrigin()}/auth/callback?next=${encodeURIComponent("/login?verified=1")}`,
      },
    });
    if (error) return { success: false, message: getAuthErrorMessage(error) };
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { success: false, message: "An account with this email already exists. Try signing in." };
    }
    await syncAuthUser(data.user);
    revalidatePath("/", "layout");
    return {
      success: true,
      requiresVerification: !data.session,
      message: data.session ? "Your account is ready." : "Check your inbox to verify your email before signing in.",
    };
  } catch (error) {
    return { success: false, message: getAuthErrorMessage(error) };
  }
}

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return validationResult(parsed.error);
  const { email, password, rememberMe } = parsed.data;
  try {
    const supabase = await createClient({ rememberMe });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, message: getAuthErrorMessage(error) };
    if (!data.session) return { success: false, message: "Please verify your email before signing in." };
    await syncAuthUser(data.user);
    const cookieStore = await cookies();
    cookieStore.set("sp_remember", rememberMe ? "1" : "0", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : undefined,
      path: "/",
    });
    revalidatePath("/", "layout");
    return { success: true, message: "Welcome back." };
  } catch (error) {
    return { success: false, message: getAuthErrorMessage(error) };
  }
}

export async function forgotPasswordAction(input: unknown): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return validationResult(parsed.error);
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${await getOrigin()}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
    });
    if (error) return { success: false, message: getAuthErrorMessage(error) };
    return { success: true, message: "If an account exists for that email, we sent a reset link." };
  } catch (error) {
    return { success: false, message: getAuthErrorMessage(error) };
  }
}

export async function resetPasswordAction(input: unknown): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return validationResult(parsed.error);
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return { success: false, message: "This reset link is invalid or has expired." };
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return { success: false, message: getAuthErrorMessage(error) };
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    return { success: true, message: "Your password was updated. You can now sign in." };
  } catch (error) {
    return { success: false, message: getAuthErrorMessage(error) };
  }
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const cookieStore = await cookies();
  cookieStore.delete("sp_remember");
  revalidatePath("/", "layout");
}
