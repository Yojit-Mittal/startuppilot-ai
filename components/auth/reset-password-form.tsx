"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { AuthCard, FieldError, PasswordStrength } from "@/components/auth";
import { MatrixLoader } from "@/components/ui/matrix-loader";
import { resetPasswordAction } from "@/app/auth/actions";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/auth/validation";

export function ResetPasswordForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string>();

  const {
    register,
    setError,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const password = watch("password", "");

  async function onSubmit(values: ResetPasswordInput) {
    const result = await resetPasswordAction(values);
    if (!result.success) {
      Object.entries(result.fieldErrors ?? {}).forEach(([field, msg]) =>
        setError(field as keyof ResetPasswordInput, { type: "server", message: msg })
      );
      setMessage(result.message || "Please check the highlighted fields.");
      return;
    }
    setMessage(result.message);
    setTimeout(() => router.replace("/login"), 1200);
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Make it unique and keep your account protected."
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
            htmlFor="reset-password"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            New password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              id="reset-password"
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
            htmlFor="reset-confirm"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Confirm password
          </label>
          <input
            id="reset-confirm"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-violet-400 px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-violet-500/10 active:scale-[0.99]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <MatrixLoader size="sm" variant="dark" />
              <span>Updating password...</span>
            </div>
          ) : (
            "Update password"
          )}
        </button>
      </form>
    </AuthCard>
  );
}
