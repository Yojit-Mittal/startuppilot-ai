"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { AuthCard, FieldError, GoogleButton } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction } from "@/app/auth/actions";
import { getSafePostAuthPath } from "@/lib/auth/redirects";
import { loginSchema, type LoginInput } from "@/lib/auth/validation";

export function LoginForm({ nextPath = "/dashboard", initialError, initialMessage }: { nextPath?: string; initialError?: string; initialMessage?: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(initialError);
  const [serverMessage, setServerMessage] = useState(initialMessage);
  const { register, setError, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { rememberMe: true } });

  async function onSubmit(values: LoginInput) {
    setServerError(undefined); setServerMessage(undefined);
    const result = await loginAction(values);
    if (!result.success) {
      Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) => setError(field as keyof LoginInput, { type: "server", message }));
      setServerError(result.message ?? "Please check the highlighted fields.");
      return;
    }
    router.replace(getSafePostAuthPath(nextPath));
    router.refresh();
  }

  return <AuthCard title="Welcome back" description="Sign in to continue building your next big idea."><form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
    {serverError && <div role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">{serverError}</div>}
    {serverMessage && <div role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200">{serverMessage}</div>}
    <div><Label htmlFor="login-email" className="text-white/75">Email address</Label><div className="relative mt-1.5"><Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="login-email" type="email" autoComplete="email" placeholder="you@company.com" className="border-white/15 bg-white/[0.06] pl-9 text-white placeholder:text-white/30" error={!!errors.email} {...register("email")} /></div><FieldError message={errors.email?.message} /></div>
    <div><div className="flex items-center justify-between"><Label htmlFor="login-password" className="text-white/75">Password</Label><Link href="/forgot-password" className="text-xs text-indigo-300 transition hover:text-indigo-200">Forgot password?</Link></div><div className="relative mt-1.5"><LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Your password" className="border-white/15 bg-white/[0.06] pl-9 pr-10 text-white placeholder:text-white/30" error={!!errors.password} {...register("password")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1.5 rounded p-1 text-white/40 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div><FieldError message={errors.password?.message} /></div>
    <label className="flex cursor-pointer items-center gap-2 text-xs text-white/55"><input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-white/10 accent-indigo-500" {...register("rememberMe")} />Remember me</label>
    <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Sign in</Button>
    <div className="relative py-1"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div><span className="relative mx-auto block w-fit bg-transparent px-3 text-[11px] uppercase tracking-widest text-white/35">or</span></div>
    <GoogleButton nextPath={nextPath} />
    <p className="pt-1 text-center text-sm text-white/50">New to StartupPilot? <Link href="/signup" className="font-medium text-indigo-300 hover:text-indigo-200">Create an account</Link></p>
  </form></AuthCard>;
}
