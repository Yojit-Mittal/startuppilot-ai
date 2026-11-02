"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { AuthCard, FieldError } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordAction } from "@/app/auth/actions";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/auth/validation";

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string>();
  const { register, setError, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });
  async function onSubmit(values: ForgotPasswordInput) { const result = await forgotPasswordAction(values); if (result.success) setMessage(result.message); else { Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) => setError(field as keyof ForgotPasswordInput, { type: "server", message })); setMessage(result.message || "Please check the highlighted fields."); } }
  return <AuthCard title="Reset your password" description="Enter your email and we’ll send a secure link to get you back in."><form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>{message && <div role="status" className="rounded-lg border border-indigo-300/20 bg-indigo-400/10 px-3 py-2.5 text-sm text-indigo-100">{message}</div>}<div><Label htmlFor="forgot-email" className="text-white/75">Email address</Label><div className="relative mt-1.5"><Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" /><Input id="forgot-email" type="email" autoComplete="email" placeholder="you@company.com" className="border-white/15 bg-white/[0.06] pl-9 text-white placeholder:text-white/30" error={!!errors.email} {...register("email")} /></div><FieldError message={errors.email?.message} /></div><Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Send reset link</Button><Link href="/login" className="flex items-center justify-center gap-2 text-sm text-white/55 transition hover:text-white"><ArrowLeft className="h-4 w-4" />Back to sign in</Link></form></AuthCard>;
}
