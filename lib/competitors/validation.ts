import { z } from "zod";
import { COMPETITOR_TYPES, THREAT_LEVELS } from "./constants";

export const competitorTypeSchema = z.enum(COMPETITOR_TYPES);
export const threatLevelSchema = z.enum(THREAT_LEVELS);

export const competitorSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, "Name is required").max(120),
  description: z.string().min(10, "Description should be at least 10 characters"),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
  competitorType: competitorTypeSchema,
  threatLevel: threatLevelSchema,
  targetAudience: z.string().min(1),
  valueProposition: z.string().min(1),
  pricingStrategy: z.string().min(1),
  marketingStrategy: z.string().min(1),
  strengths: z.array(z.string()).min(1),
  weaknesses: z.array(z.string()).min(1),
  keyFeatures: z.array(z.string()).min(1),
  differentiation: z.string().min(1),
  marketShare: z.string().min(1),
});

export const competitorAnalysisSchema = z.object({
  id: z.string().uuid().optional(),
  projectId: z.string().uuid(),
  analysisVersion: z.number().int().min(1),
  marketOverview: z.string().min(10),
  marketSize: z.string().min(1),
  growthRate: z.string().min(1),
  keyTrends: z.array(z.string()).min(1),
  barriersToEntry: z.array(z.string()).min(1),
  risks: z.array(z.string()).min(1),
  recommendations: z.array(z.string()).min(1),
  competitors: z.array(competitorSchema).min(3),
  generatedByAI: z.boolean().default(true),
});

export type Competitor = z.infer<typeof competitorSchema>;
export type CompetitorAnalysis = z.infer<typeof competitorAnalysisSchema>;

// Used by AI generation to structure its output
export const generateCompetitorsOutputSchema = z.object({
  marketOverview: z.string().describe("A high-level summary of the market landscape"),
  marketSize: z.string().describe("Estimated market size (e.g., '$10B by 2025')"),
  growthRate: z.string().describe("Estimated compound annual growth rate (CAGR)"),
  keyTrends: z.array(z.string()).describe("3-5 key trends shaping this market"),
  barriersToEntry: z.array(z.string()).describe("Main barriers for new entrants"),
  risks: z.array(z.string()).describe("Market or competitive risks"),
  recommendations: z.array(z.string()).describe("Strategic recommendations based on the landscape"),
  competitors: z.array(z.object({
    name: z.string(),
    description: z.string().describe("A brief overview of what this competitor does"),
    website: z.string().describe("The primary URL of the competitor, if known. Leave blank if unknown"),
    competitorType: z.enum(["Direct", "Indirect", "Replacement"]),
    threatLevel: z.enum(["Low", "Medium", "High", "Critical"]),
    targetAudience: z.string().describe("Who they primarily sell to"),
    valueProposition: z.string().describe("Their core promise to customers"),
    pricingStrategy: z.string().describe("How they price their product/service"),
    marketingStrategy: z.string().describe("How they acquire customers"),
    strengths: z.array(z.string()).describe("3-5 key strengths"),
    weaknesses: z.array(z.string()).describe("3-5 key weaknesses"),
    keyFeatures: z.array(z.string()).describe("Main product features"),
    differentiation: z.string().describe("How they differentiate from others"),
    marketShare: z.string().describe("Estimated market share or presence (e.g., 'Market Leader', 'Niche Player')"),
  })).min(3).max(10).describe("List of 3 to 10 competitors, ranging from direct to indirect"),
});

export type GenerateCompetitorsOutput = z.infer<typeof generateCompetitorsOutputSchema>;
