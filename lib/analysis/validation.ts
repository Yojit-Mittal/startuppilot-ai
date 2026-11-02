import { z } from "zod";

export const analysisVersionSchema = z.coerce.number().int().min(1, "Invalid analysis version");

export const analysisQuerySchema = z.object({
  version: analysisVersionSchema.optional().catch(undefined),
});
