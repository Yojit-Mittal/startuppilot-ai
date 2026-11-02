import { z } from 'zod';

export const analyticsRangeSchema = z.object({
  range: z.enum(['7d', '30d', '90d', '6m', '1y', 'custom']).default('30d'),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export const analyticsExportSchema = analyticsRangeSchema.extend({
  format: z.enum(['CSV', 'PDF', 'PNG']),
});

export type AnalyticsRangeInput = z.infer<typeof analyticsRangeSchema>;
export type AnalyticsExportInput = z.infer<typeof analyticsExportSchema>;
