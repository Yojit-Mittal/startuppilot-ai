import { z } from "zod";

export const passwordSchema = z.string().min(8, "Use at least 8 characters").regex(/[A-Z]/, "Add an uppercase letter").regex(/[a-z]/, "Add a lowercase letter").regex(/[0-9]/, "Add a number").regex(/[^A-Za-z0-9]/, "Add a special character");
export const loginSchema = z.object({ email: z.string().trim().email("Enter a valid email address"), password: z.string().min(1, "Enter your password"), rememberMe: z.boolean().default(true) });
export const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address"), password: passwordSchema,
  confirmPassword: z.string().min(1, "Confirm your password"),
  acceptTerms: z.boolean().refine((value) => value, "Accept the terms to continue"),
}).refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export const forgotPasswordSchema = z.object({ email: z.string().trim().email("Enter a valid email address") });
export const resetPasswordSchema = z.object({ password: passwordSchema, confirmPassword: z.string().min(1, "Confirm your password") }).refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
