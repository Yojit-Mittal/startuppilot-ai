import { z } from "zod";
import { LEAN_CANVAS_FIELDS } from "@/lib/lean-canvas/constants";

const canvasBlock = z
  .string()
  .trim()
  .min(10, "Canvas section must be at least 10 characters.")
  .max(2500, "Canvas section must be 2,500 characters or fewer.");

export const leanCanvasSchema = z.object({
  problem: canvasBlock,
  customerSegments: canvasBlock,
  uniqueValueProposition: canvasBlock,
  solution: canvasBlock,
  channels: canvasBlock,
  revenueStreams: canvasBlock,
  costStructure: canvasBlock,
  keyMetrics: canvasBlock,
  unfairAdvantage: canvasBlock,
});

export const leanCanvasUpdateSchema = leanCanvasSchema.partial().refine(
  (value) => LEAN_CANVAS_FIELDS.some((field) => typeof value[field] === "string"),
  "At least one canvas field is required."
);

export const leanCanvasVersionSchema = z.coerce.number().int().min(1, "Invalid Lean Canvas version");

export const leanCanvasQuerySchema = z.object({
  canvasVersion: leanCanvasVersionSchema.optional().catch(undefined),
  compareVersion: leanCanvasVersionSchema.optional().catch(undefined),
});

export type LeanCanvasValues = z.infer<typeof leanCanvasSchema>;
export type LeanCanvasUpdateValues = z.infer<typeof leanCanvasUpdateSchema>;
