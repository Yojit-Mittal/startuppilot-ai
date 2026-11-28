"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { AuthCard, FieldError } from "@/components/auth";
import { MatrixLoader } from "@/components/ui/matrix-loader";
import { loginAction } from "@/app/auth/actions";
import { getSafePostAuthPath } from "@/lib/auth/redirects";
import { loginSchema, type LoginInput } from "@/lib/auth/validation";

export function LoginForm({
  nextPath = "/dashboard",
  initialError,
  initialMessage,
}: {
  nextPath?: string;
  initialError?: string;
  initialMessage?: string;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(initialError);
  const [serverMessage, setServerMessage] = useState(initialMessage);

  const {
    register,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: true },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(undefined);
    setServerMessage(undefined);
    const result = await loginAction(values);

    if (!result.success) {
      Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) =>
        setError(field as keyof LoginInput, { type: "server", message })
      );
      setServerError(result.message ?? "Please check the highlighted fields.");
      return;
    }

    router.replace(getSafePostAuthPath(nextPath));
    router.refresh();
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your workspace to continue building and validating."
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
            htmlFor="login-email"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="login-email"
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
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-gray-300"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-gray-400 transition hover:text-violet-300 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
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
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-400">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-700 bg-gray-900 accent-violet-400"
              {...register("rememberMe")}
            />
            Remember me
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-violet-400 px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-violet-500/10 active:scale-[0.99]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <MatrixLoader size="sm" variant="dark" />
              <span>Signing in...</span>
            </div>
          ) : (
            "Sign in"
          )}
        </button>

        <div className="flex items-center pt-2">
          <div className="h-px flex-1 bg-gray-800" />
        </div>

        <p className="text-center text-sm text-gray-400">
          New to StartupPilot?{" "}
          <Link
            href="/signup"
            className="font-medium text-violet-400 hover:text-violet-300 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
