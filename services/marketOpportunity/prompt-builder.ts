type PromptContext = {
  project: {
    startupName: string;
    tagline: string;
    industry: string;
    startupStage: string;
    country: string;
    description: string;
    website?: string | null;
  };
  analysis?: Record<string, unknown> | null;
  leanCanvas?: Record<string, unknown> | null;
  personas?: Array<Record<string, unknown>> | null;
  competitorAnalysis?: Record<string, unknown> | null;
  strategyAnalysis?: Record<string, unknown> | null;
};

export function buildMarketOpportunityPrompt(context: PromptContext): string {
  const { project, analysis, leanCanvas, personas, competitorAnalysis, strategyAnalysis } = context;
  const insights = [
    analysis && `Startup analysis: ${JSON.stringify(analysis)}`,
    leanCanvas && `Lean canvas: ${JSON.stringify(leanCanvas)}`,
    personas?.length && `Customer personas: ${JSON.stringify(personas)}`,
    competitorAnalysis && `Competitor analysis: ${JSON.stringify(competitorAnalysis)}`,
    strategyAnalysis && `Strategic analysis: ${JSON.stringify(strategyAnalysis)}`,
  ].filter(Boolean).join('\n\n');

  return `You are a startup advisor and venture capital analyst. Create a practical market opportunity, go-to-market, and investor-readiness assessment.

STARTUP
Name: ${project.startupName}
Tagline: ${project.tagline}
Industry: ${project.industry}
Stage: ${project.startupStage}
Country: ${project.country}
Description: ${project.description}
Website: ${project.website ?? 'N/A'}

PRIOR INSIGHTS
${insights || 'No prior analyses are available. State clear, conservative assumptions.'}

Return only a JSON object matching this shape:
{
  "marketOpportunity": {
    "tam": "string with currency, year, and sizing basis",
    "sam": "string with currency, year, and sizing basis",
    "som": "string with currency, timeframe, and sizing basis",
    "marketGrowthRate": "string",
    "marketSummary": "string",
    "marketAssumptions": ["string"],
    "expansionOpportunities": ["string"],
    "marketRisks": ["string"]
  },
  "goToMarket": {
    "positioning": "string",
    "pricingStrategy": "string",
    "launchPlan": "string",
    "customerAcquisition": "string",
    "salesStrategy": "string",
    "growthStrategy": "string",
    "marketingChannels": ["string"],
    "earlyAdopters": ["string"]
  },
  "investorReadiness": {
    "overallScore": 0,
    "investmentScore": 0,
    "technologyScore": 0,
    "scalabilityScore": 0,
    "marketScore": 0,
    "teamScore": 0,
    "executionScore": 0,
    "fundingStageRecommendation": "string",
    "keyStrengths": ["string"],
    "majorRisks": ["string"],
    "recommendations": ["string"]
  }
}

All scores must be integers from 0 to 100. Do not include markdown or explanatory text outside the JSON object.`;
}
