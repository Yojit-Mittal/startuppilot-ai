import { z } from "zod";

export const swotSchema = z.object({
  strengths: z.array(z.string().min(1)).min(1),
  weaknesses: z.array(z.string().min(1)).min(1),
  opportunities: z.array(z.string().min(1)).min(1),
  threats: z.array(z.string().min(1)).min(1),
});

export const businessModelCanvasSchema = z.object({
  keyPartners: z.array(z.string().min(1)).min(1),
  keyActivities: z.array(z.string().min(1)).min(1),
  keyResources: z.array(z.string().min(1)).min(1),
  valuePropositions: z.array(z.string().min(1)).min(1),
  customerRelationships: z.array(z.string().min(1)).min(1),
  channels: z.array(z.string().min(1)).min(1),
  customerSegments: z.array(z.string().min(1)).min(1),
  costStructure: z.array(z.string().min(1)).min(1),
  revenueStreams: z.array(z.string().min(1)).min(1),
});

export const porterForcesSchema = z.object({
  competitiveRivalry: z.string().min(1),
  supplierPower: z.string().min(1),
  buyerPower: z.string().min(1),
  threatOfSubstitutes: z.string().min(1),
  threatOfNewEntrants: z.string().min(1),
  overallIndustryAttractiveness: z.string().min(1),
});

export const pestelSchema = z.object({
  political: z.array(z.string().min(1)).min(1),
  economic: z.array(z.string().min(1)).min(1),
  social: z.array(z.string().min(1)).min(1),
  technological: z.array(z.string().min(1)).min(1),
  environmental: z.array(z.string().min(1)).min(1),
  legal: z.array(z.string().min(1)).min(1),
});

export const generateStrategyOutputSchema = z.object({
  swot: swotSchema,
  businessModel: businessModelCanvasSchema,
  porterForces: porterForcesSchema,
  pestel: pestelSchema,
});

export type SWOTValues = z.infer<typeof swotSchema>;
export type BusinessModelCanvasValues = z.infer<typeof businessModelCanvasSchema>;
export type PorterForcesValues = z.infer<typeof porterForcesSchema>;
export type PESTELValues = z.infer<typeof pestelSchema>;
export type GenerateStrategyOutput = z.infer<typeof generateStrategyOutputSchema>;

export const swotUpdateSchema = z.object({
  strengths: z.array(z.string()).optional(),
  weaknesses: z.array(z.string()).optional(),
  opportunities: z.array(z.string()).optional(),
  threats: z.array(z.string()).optional(),
});

export const bmcUpdateSchema = z.object({
  keyPartners: z.array(z.string()).optional(),
  keyActivities: z.array(z.string()).optional(),
  keyResources: z.array(z.string()).optional(),
  valuePropositions: z.array(z.string()).optional(),
  customerRelationships: z.array(z.string()).optional(),
  channels: z.array(z.string()).optional(),
  customerSegments: z.array(z.string()).optional(),
  costStructure: z.array(z.string()).optional(),
  revenueStreams: z.array(z.string()).optional(),
});

export const porterUpdateSchema = z.object({
  competitiveRivalry: z.string().optional(),
  supplierPower: z.string().optional(),
  buyerPower: z.string().optional(),
  threatOfSubstitutes: z.string().optional(),
  threatOfNewEntrants: z.string().optional(),
  overallIndustryAttractiveness: z.string().optional(),
});

export const pestelUpdateSchema = z.object({
  political: z.array(z.string()).optional(),
  economic: z.array(z.string()).optional(),
  social: z.array(z.string()).optional(),
  technological: z.array(z.string()).optional(),
  environmental: z.array(z.string()).optional(),
  legal: z.array(z.string()).optional(),
});

export const strategyQuerySchema = z.object({
  strategyVersion: z.coerce.number().int().min(1).optional().catch(undefined),
});
