"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, UserRound, Mail, LockKeyhole } from "lucide-react";
import { AuthCard, FieldError, GoogleButton, PasswordStrength } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signupAction } from "@/app/auth/actions";
import { getSafePostAuthPath } from "@/lib/auth/redirects";
import { signupSchema, type SignupInput } from "@/lib/auth/validation";

export function SignupForm({ nextPath = "/dashboard" }: { nextPath?: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverMessage, setServerMessage] = useState<string>();
  const [serverError, setServerError] = useState<string>();
  const { register, setError, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupInput>({ resolver: zodResolver(signupSchema), defaultValues: { acceptTerms: false } });
  const password = watch("password", "");

  async function onSubmit(values: SignupInput) {
    setServerError(undefined); setServerMessage(undefined);
    const result = await signupAction(values);
    if (!result.success) { Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) => setError(field as keyof SignupInput, { type: "server", message })); setServerError(result.message ?? "Please check the highlighted fields."); return; }
    if (result.requiresVerification) { setServerMessage(result.message); return; }
    router.replace(getSafePostAuthPath(nextPath)); router.refresh();
  }

  return <AuthCard title="Create your account" description="Turn early-stage ideas into clear, confident decisions."><form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
    {serverError && <div role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">{serverError}</div>}
    {serverMessage && <div role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200">{serverMessage}</div>}
    <div><Label htmlFor="signup-name" className="text-white/75">Full name</Label><div className="relative mt-1.5"><UserRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="signup-name" autoComplete="name" placeholder="Alex Morgan" className="border-white/15 bg-white/[0.06] pl-9 text-white placeholder:text-white/30" error={!!errors.fullName} {...register("fullName")} /></div><FieldError message={errors.fullName?.message} /></div>
    <div><Label htmlFor="signup-email" className="text-white/75">Email address</Label><div className="relative mt-1.5"><Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="signup-email" type="email" autoComplete="email" placeholder="you@company.com" className="border-white/15 bg-white/[0.06] pl-9 text-white placeholder:text-white/30" error={!!errors.email} {...register("email")} /></div><FieldError message={errors.email?.message} /></div>
    <div><Label htmlFor="signup-password" className="text-white/75">Password</Label><div className="relative mt-1.5"><LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="signup-password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a strong password" className="border-white/15 bg-white/[0.06] pl-9 pr-10 text-white placeholder:text-white/30" error={!!errors.password} {...register("password")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1.5 rounded p-1 text-white/40 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div><FieldError message={errors.password?.message} /><div className="mt-2"><PasswordStrength value={password} /></div></div>
    <div><Label htmlFor="signup-confirm" className="text-white/75">Confirm password</Label><Input id="signup-confirm" type="password" autoComplete="new-password" placeholder="Repeat your password" className="mt-1.5 border-white/15 bg-white/[0.06] text-white placeholder:text-white/30" error={!!errors.confirmPassword} {...register("confirmPassword")} /><FieldError message={errors.confirmPassword?.message} /></div>
    <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-white/55"><input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-white/10 accent-indigo-500" {...register("acceptTerms")} />I agree to the Terms of Service and Privacy Policy.</label><FieldError message={errors.acceptTerms?.message} />
    <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Create account</Button>
    <div className="relative py-1"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div><span className="relative mx-auto block w-fit px-3 text-[11px] uppercase tracking-widest text-white/35">or</span></div>
    <GoogleButton nextPath={nextPath} />
    <p className="pt-1 text-center text-sm text-white/50">Already have an account? <Link href="/login" className="font-medium text-indigo-300 hover:text-indigo-200">Sign in</Link></p>
  </form></AuthCard>;
}
