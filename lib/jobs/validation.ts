import { z } from 'zod';

export const jobTypeSchema = z.enum([
  'GenerateStartupAnalysis',
  'GenerateLeanCanvas',
  'GeneratePersonas',
  'GenerateCompetitorAnalysis',
  'GenerateStrategy',
  'GenerateMarketOpportunity',
  'GenerateRoadmap',
  'GenerateReport',
  'AnalyticsSnapshot',
  'HealthScoreRefresh',
]);

export const jobStatusSchema = z.enum(['QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED']);

export const createJobSchema = z.object({
  projectId: z.string().uuid(),
  jobType: jobTypeSchema,
  metadata: z.record(z.unknown()).optional(),
});

export const updateJobSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema.optional(),
  progress: z.number().int().min(0).max(100).optional(),
  errorMessage: z.string().max(2000).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const jobListQuerySchema = z.object({
  projectId: z.string().uuid().optional(),
  status: jobStatusSchema.optional(),
  limit: z.number().int().min(1).max(100).default(30),
});

export type JobType = z.infer<typeof jobTypeSchema>;
export type CreateJobInput = z.infer<typeof createJobSchema>;
export type JobListQuery = z.infer<typeof jobListQuerySchema>;
