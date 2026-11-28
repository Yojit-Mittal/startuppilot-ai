"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { AuthCard, FieldError } from "@/components/auth";
import { MatrixLoader } from "@/components/ui/matrix-loader";
import { forgotPasswordAction } from "@/app/auth/actions";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/auth/validation";

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string>();
  const {
    register,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(values: ForgotPasswordInput) {
    const result = await forgotPasswordAction(values);
    if (result.success) {
      setMessage(result.message);
    } else {
      Object.entries(result.fieldErrors ?? {}).forEach(([field, msg]) =>
        setError(field as keyof ForgotPasswordInput, { type: "server", message: msg })
      );
      setMessage(result.message || "Please check the highlighted fields.");
    }
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email address and we'll send a secure reset link."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {message && (
          <div
            role="status"
            className="rounded-md border border-violet-500/30 bg-violet-500/10 px-3.5 py-2.5 text-sm text-violet-200"
          >
            {message}
          </div>
        )}

        <div>
          <label
            htmlFor="forgot-email"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className={`auth-dark-input w-full rounded-md border ${
                errors.email ? "border-rose-500" : "border-gray-700"
              } bg-gray-900 px-3.5 py-2.5 pl-9 text-sm text-gray-100 placeholder:text-gray-500 outline-none transition-colors focus:border-violet-400 focus:ring-1 focus:ring-violet-400`}
              {...register("email")}
            />
          </div>
          <FieldError message={errors.email?.message} />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-violet-400 px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-violet-500/10 active:scale-[0.99]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <MatrixLoader size="sm" variant="dark" />
              <span>Sending link...</span>
            </div>
          ) : (
            "Send reset link"
          )}
        </button>

        <Link
          href="/login"
          className="flex items-center justify-center gap-2 pt-2 text-sm text-gray-400 transition hover:text-violet-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </form>
    </AuthCard>
  );
}
