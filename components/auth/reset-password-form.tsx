"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { AuthCard, FieldError, PasswordStrength } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordAction } from "@/app/auth/actions";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/auth/validation";

export function ResetPasswordForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string>();
  const { register, setError, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });
  const password = watch("password", "");
  async function onSubmit(values: ResetPasswordInput) { const result = await resetPasswordAction(values); if (!result.success) { Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) => setError(field as keyof ResetPasswordInput, { type: "server", message })); setMessage(result.message || "Please check the highlighted fields."); return; } setMessage(result.message); setTimeout(() => router.replace("/login"), 1200); }
  return <AuthCard title="Choose a new password" description="Make it unique and keep your account protected."><form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>{message && <div role="status" className="rounded-lg border border-indigo-300/20 bg-indigo-400/10 px-3 py-2.5 text-sm text-indigo-100">{message}</div>}<div><Label htmlFor="reset-password" className="text-white/75">New password</Label><div className="relative mt-1.5"><LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="reset-password" type={showPassword ? "text" : "password"} autoComplete="new-password" className="border-white/15 bg-white/[0.06] pl-9 pr-10 text-white placeholder:text-white/30" placeholder="Create a strong password" error={!!errors.password} {...register("password")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1.5 rounded p-1 text-white/40 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div><FieldError message={errors.password?.message} /><div className="mt-2"><PasswordStrength value={password} /></div></div><div><Label htmlFor="reset-confirm" className="text-white/75">Confirm password</Label><Input id="reset-confirm" type="password" autoComplete="new-password" className="mt-1.5 border-white/15 bg-white/[0.06] text-white" error={!!errors.confirmPassword} {...register("confirmPassword")} /><FieldError message={errors.confirmPassword?.message} /></div><Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Update password</Button></form></AuthCard>;
}
