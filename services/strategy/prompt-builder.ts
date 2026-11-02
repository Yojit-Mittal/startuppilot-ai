import type { SerializedProject } from "@/lib/projects/utils";
import type { SerializedStartupAnalysis } from "@/lib/analysis/utils";
import type { SerializedLeanCanvas } from "@/lib/lean-canvas/utils";
import type { SerializedPersona } from "@/lib/personas/utils";
import type { SerializedCompetitorAnalysis } from "@/lib/competitors/utils";

export function buildStrategyPrompt({
  project,
  analysis,
  leanCanvas,
  personas,
  competitorAnalysis,
}: {
  project: SerializedProject;
  analysis: SerializedStartupAnalysis | null;
  leanCanvas: SerializedLeanCanvas | null;
  personas: SerializedPersona[];
  competitorAnalysis: SerializedCompetitorAnalysis | null;
}) {
  return `
You are a world-class business strategy consultant with deep expertise in startup strategy, competitive analysis, and market positioning.

Your task is to generate a comprehensive strategic analysis for a startup, producing four frameworks in a single structured JSON response.

# Startup Context
- Name: ${project.startupName}
- Tagline: ${project.tagline}
- Industry: ${project.industry}
- Stage: ${project.startupStage}
- Country: ${project.country}
- Description: ${project.description}
${project.website ? `- Website: ${project.website}` : ""}

${
  analysis
    ? `
## Previous Startup Analysis
- Value Proposition: ${analysis.valueProposition}
- Target Audience: ${analysis.targetAudience}
- Competitive Advantage: ${analysis.competitiveAdvantage}
- Market Opportunity: ${analysis.marketOpportunity}
- Problem Statement: ${analysis.problemStatement}
- Solution Overview: ${analysis.solutionOverview}
- Overall Score: ${analysis.overallScore}/100
`
    : ""
}

${
  leanCanvas
    ? `
## Lean Canvas
- Problem: ${leanCanvas.problem}
- Solution: ${leanCanvas.solution}
- Unique Value Proposition: ${leanCanvas.uniqueValueProposition}
- Unfair Advantage: ${leanCanvas.unfairAdvantage}
- Customer Segments: ${leanCanvas.customerSegments}
- Revenue Streams: ${leanCanvas.costStructure}
- Cost Structure: ${leanCanvas.costStructure}
- Key Metrics: ${leanCanvas.keyMetrics}
- Channels: ${leanCanvas.channels}
`
    : ""
}

${
  personas && personas.length > 0
    ? `
## Customer Personas
${personas.map((p) => `- ${p.personaName}: ${p.occupation}, Goals: ${p.goals}, Pain Points: ${p.painPoints}`).join("\n")}
`
    : ""
}

${
  competitorAnalysis
    ? `
## Market & Competitor Context
- Market Overview: ${competitorAnalysis.marketOverview}
- Market Size: ${competitorAnalysis.marketSize}
- Growth Rate: ${competitorAnalysis.growthRate}
- Key Trends: ${competitorAnalysis.keyTrends.join(", ")}
- Barriers to Entry: ${competitorAnalysis.barriersToEntry.join(", ")}
- Risks: ${competitorAnalysis.risks.join(", ")}
${competitorAnalysis.competitors.map((c) => `- Competitor: ${c.name} (${c.competitorType}, Threat: ${c.threatLevel}) — ${c.valueProposition}`).join("\n")}
`
    : ""
}

# Task
Generate all four strategic frameworks for this startup:

## 1. SWOT Analysis
- "strengths": 4-6 internal strengths of this startup
- "weaknesses": 4-6 internal weaknesses or gaps
- "opportunities": 4-6 external opportunities in the market
- "threats": 4-6 external threats or risks

## 2. Business Model Canvas
For each of the 9 building blocks, provide 3-5 specific items:
- "keyPartners", "keyActivities", "keyResources", "valuePropositions", "customerRelationships", "channels", "customerSegments", "costStructure", "revenueStreams"

## 3. Porter's Five Forces
For each force, write a detailed paragraph (2-4 sentences) analyzing the force for this specific startup:
- "competitiveRivalry", "supplierPower", "buyerPower", "threatOfSubstitutes", "threatOfNewEntrants"
- "overallIndustryAttractiveness": A summary paragraph of the overall industry attractiveness based on all five forces.

## 4. PESTEL Analysis
For each factor, provide 3-5 specific items relevant to this startup:
- "political", "economic", "social", "technological", "environmental", "legal"

Ensure your JSON strictly matches the schema. Be specific and actionable — avoid generic statements.
`;
}
