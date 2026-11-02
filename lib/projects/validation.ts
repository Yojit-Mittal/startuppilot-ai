import { z } from "zod";
import {
  INDUSTRIES,
  PROJECT_PAGE_SIZES,
  PROJECT_SORT_OPTIONS,
  PROJECT_STATUSES,
  PROJECT_VIEW_OPTIONS,
  PROJECT_VISIBILITY_OPTIONS,
  STARTUP_STAGES,
} from "@/lib/projects/constants";

const trimmedString = (message: string) =>
  z
    .string({ required_error: message })
    .trim()
    .min(1, message);

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .pipe(z.string().url("Enter a valid URL, including https://").optional());

export const projectFormSchema = z.object({
  startupName: trimmedString("Startup name is required").max(120, "Startup name must be 120 characters or fewer"),
  tagline: trimmedString("Tagline is required").max(160, "Tagline must be 160 characters or fewer"),
  description: trimmedString("Description is required")
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be 2,000 characters or fewer"),
  industry: z.enum(INDUSTRIES, { required_error: "Choose an industry" }),
  country: trimmedString("Country is required").max(80, "Country must be 80 characters or fewer"),
  startupStage: z.enum(STARTUP_STAGES, { required_error: "Choose a startup stage" }),
  website: optionalUrl,
});

export const projectUpdateSchema = projectFormSchema;

export const projectIdSchema = z.string().uuid("Invalid project id");

export const projectListQuerySchema = z.object({
  search: z.string().trim().max(120).optional().catch(undefined),
  industry: z.enum(INDUSTRIES).optional().catch(undefined),
  startupStage: z.enum(STARTUP_STAGES).optional().catch(undefined),
  status: z.enum(PROJECT_STATUSES).optional().catch(undefined),
  visibility: z.enum(PROJECT_VISIBILITY_OPTIONS).optional().catch("active"),
  favorite: z.coerce.boolean().optional().catch(undefined),
  sort: z.enum(PROJECT_SORT_OPTIONS).optional().catch("newest"),
  view: z.enum(PROJECT_VIEW_OPTIONS).optional().catch("grid"),
  page: z.coerce.number().int().min(1).optional().catch(1),
  pageSize: z.coerce
    .number()
    .int()
    .refine((value) => PROJECT_PAGE_SIZES.includes(value as 6 | 12 | 24 | 48), "Invalid page size")
    .optional()
    .catch(12),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type ProjectListQueryValues = z.infer<typeof projectListQuerySchema>;
