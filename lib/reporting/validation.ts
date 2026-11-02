import { z } from 'zod';

export const reportTypeSchema = z.enum(['ExecutiveSummary', 'StartupValidation', 'LeanCanvas', 'CustomerPersonas', 'CompetitorAnalysis', 'StrategicAnalysis', 'InvestorReadiness', 'GoToMarket', 'ExecutionRoadmap', 'CompleteStartup']);
export const reportFormatSchema = z.enum(['PDF', 'DOCX', 'HTML', 'Markdown', 'JSON', 'CSV']);

export const reportRequestSchema = z.object({
  title: z.string().trim().min(3).max(200),
  reportType: reportTypeSchema,
  fileFormat: reportFormatSchema,
  description: z.string().trim().max(1_000).default(''),
  sections: z.array(z.string()).min(1).max(20),
});

export type ReportRequest = z.infer<typeof reportRequestSchema>;
