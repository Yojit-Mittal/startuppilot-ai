"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { AuthCard, FieldError, PasswordStrength } from "@/components/auth";
import { MatrixLoader } from "@/components/ui/matrix-loader";
import { signupAction } from "@/app/auth/actions";
import { getSafePostAuthPath } from "@/lib/auth/redirects";
import { signupSchema, type SignupInput } from "@/lib/auth/validation";

export function SignupForm({ nextPath = "/dashboard" }: { nextPath?: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverMessage, setServerMessage] = useState<string>();
  const [serverError, setServerError] = useState<string>();

  const {
    register,
    setError,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { acceptTerms: false },
  });

  const password = watch("password", "");

  async function onSubmit(values: SignupInput) {
    setServerError(undefined);
    setServerMessage(undefined);
    const result = await signupAction(values);

    if (!result.success) {
      Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) =>
        setError(field as keyof SignupInput, { type: "server", message })
      );
      setServerError(result.message ?? "Please check the highlighted fields.");
      return;
    }

    if (result.requiresVerification) {
      setServerMessage(result.message);
      return;
    }

    router.replace(getSafePostAuthPath(nextPath));
    router.refresh();
  }

  return (
    <AuthCard
      title="Create your account"
      description="Turn early-stage startup ideas into structured, high-conviction decisions."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-md border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
          >
            {serverError}
          </div>
        )}

        {serverMessage && (
          <div
            role="status"
            className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-200"
          >
            {serverMessage}
          </div>
        )}

        <div>
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Full name
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              className={`auth-dark-input w-full rounded-md border ${
                errors.fullName ? "border-rose-500" : "border-gray-700"
              } bg-gray-900 px-3.5 py-2.5 pl-9 text-sm text-gray-100 placeholder:text-gray-500 outline-none transition-colors focus:border-violet-400 focus:ring-1 focus:ring-violet-400`}
              {...register("fullName")}
            />
          </div>
          <FieldError message={errors.fullName?.message} />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="signup-email"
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

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
              className={`auth-dark-input w-full rounded-md border ${
                errors.password ? "border-rose-500" : "border-gray-700"
              } bg-gray-900 px-3.5 py-2.5 pl-9 pr-10 text-sm text-gray-100 placeholder:text-gray-500 outline-none transition-colors focus:border-violet-400 focus:ring-1 focus:ring-violet-400`}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-2.5 rounded p-1 text-gray-500 hover:text-gray-200"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError message={errors.password?.message} />
          <div className="mt-2">
            <PasswordStrength value={password} />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-confirm"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Confirm password
          </label>
          <input
            id="signup-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            className={`auth-dark-input w-full rounded-md border ${
              errors.confirmPassword ? "border-rose-500" : "border-gray-700"
            } bg-gray-900 px-3.5 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 outline-none transition-colors focus:border-violet-400 focus:ring-1 focus:ring-violet-400`}
            {...register("confirmPassword")}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>

        <div className="pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-gray-400 leading-relaxed">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-700 bg-gray-900 accent-violet-400"
              {...register("acceptTerms")}
            />
            <span>I agree to the Terms of Service and Privacy Policy.</span>
          </label>
          <FieldError message={errors.acceptTerms?.message} />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-violet-400 px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-violet-500/10 active:scale-[0.99]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <MatrixLoader size="sm" variant="dark" />
              <span>Creating account...</span>
            </div>
          ) : (
            "Create account"
          )}
        </button>

        <div className="flex items-center pt-2">
          <div className="h-px flex-1 bg-gray-800" />
        </div>

        <p className="text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-violet-400 hover:text-violet-300 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
