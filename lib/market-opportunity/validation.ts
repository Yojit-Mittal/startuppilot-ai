import { z } from 'zod';

export const marketOpportunitySchema = z.object({
  tam: z.string(),
  sam: z.string(),
  som: z.string(),
  marketGrowthRate: z.string(),
  marketSummary: z.string(),
  marketAssumptions: z.array(z.string()),
  expansionOpportunities: z.array(z.string()),
  marketRisks: z.array(z.string()),
});

export const goToMarketSchema = z.object({
  positioning: z.string(),
  pricingStrategy: z.string(),
  launchPlan: z.string(),
  customerAcquisition: z.string(),
  salesStrategy: z.string(),
  growthStrategy: z.string(),
  marketingChannels: z.array(z.string()),
  earlyAdopters: z.array(z.string()),
});

export const investorReadinessSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  investmentScore: z.number().int().min(0).max(100),
  technologyScore: z.number().int().min(0).max(100),
  scalabilityScore: z.number().int().min(0).max(100),
  marketScore: z.number().int().min(0).max(100),
  teamScore: z.number().int().min(0).max(100),
  executionScore: z.number().int().min(0).max(100),
  fundingStageRecommendation: z.string(),
  keyStrengths: z.array(z.string()),
  majorRisks: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export const generateMarketOpportunityOutputSchema = z.object({
  marketOpportunity: marketOpportunitySchema,
  goToMarket: goToMarketSchema,
  investorReadiness: investorReadinessSchema,
});

export const marketOpportunityQuerySchema = z.object({
  marketOpportunityVersion: z.coerce.number().int().min(1).optional().catch(undefined),
});

export type MarketOpportunityValues = z.infer<typeof marketOpportunitySchema>;
export type GoToMarketValues = z.infer<typeof goToMarketSchema>;
export type InvestorReadinessValues = z.infer<typeof investorReadinessSchema>;
export type GenerateMarketOpportunityOutput = z.infer<typeof generateMarketOpportunityOutputSchema>;
