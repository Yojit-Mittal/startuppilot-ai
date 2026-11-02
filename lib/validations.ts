import * as z from "zod";

export const emailSchema = z
  .string()
  .min(1, { message: "Email is required" })
  .email({ message: "Invalid email address" });

export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters" })
  .max(100, { message: "Password is too long" });

export const urlSchema = z
  .string()
  .url({ message: "Please enter a valid URL" })
  .optional()
  .or(z.literal(""));

export const phoneSchema = z
  .string()
  .regex(/^\+?[1-9]\d{1,14}$/, {
    message: "Please enter a valid phone number",
  })
  .optional()
  .or(z.literal(""));

export function validateSchema<T>(schema: z.ZodType<T>, data: unknown) {
  try {
    const validData = schema.parse(data);
    return { success: true, data: validData, error: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, data: null, error: error.flatten().fieldErrors };
    }
    return { success: false, data: null, error: "An unexpected error occurred" };
  }
}
