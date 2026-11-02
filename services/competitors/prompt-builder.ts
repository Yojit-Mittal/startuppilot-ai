import type { SerializedProject } from "@/lib/projects/utils";
import type { SerializedStartupAnalysis } from "@/lib/analysis/utils";
import type { SerializedLeanCanvas } from "@/lib/lean-canvas/utils";
import type { SerializedPersona } from "@/lib/personas/utils";

export function buildCompetitorAnalysisPrompt({
  project,
  analysis,
  leanCanvas,
  personas,
}: {
  project: SerializedProject;
  analysis: SerializedStartupAnalysis | null;
  leanCanvas: SerializedLeanCanvas | null;
  personas: SerializedPersona[];
}) {
  return `
You are an expert market researcher, business strategist, and competitive intelligence analyst. 
Your task is to generate a comprehensive Market & Competitor Analysis report for a startup.

# Startup Context
- Name: ${project.startupName}
- Tagline: ${project.tagline}
- Industry: ${project.industry}
- Stage: ${project.startupStage}
- Description: ${project.description}

${
  analysis
    ? `
## Current Startup Analysis
- Value Proposition: ${analysis.valueProposition}
- Target Audience: ${analysis.targetAudience}
- Competitive Advantage: ${analysis.competitiveAdvantage}
`
    : ""
}

${
  leanCanvas
    ? `
## Lean Canvas Context
- Problem: ${leanCanvas.problem}
- Solution: ${leanCanvas.solution}
- Unfair Advantage: ${leanCanvas.unfairAdvantage}
`
    : ""
}

${
  personas && personas.length > 0
    ? `
## Target Customer Personas
${personas.map((p) => `- ${p.personaName}: ${p.occupation}, ${p.goals}`).join("\n")}
`
    : ""
}

# Task:
Conduct a detailed market and competitor analysis for this startup.
Provide a JSON response matching exactly the required schema.

## Requirements:
1. Provide a 'marketOverview' describing the general market landscape.
2. Provide 'marketSize' (e.g., "$50B by 2028") and 'growthRate' (e.g., "12.5% CAGR").
3. Identify 3 to 5 'keyTrends' shaping this market.
4. Identify 3 to 5 'barriersToEntry' for new startups.
5. Identify 3 to 5 'risks' in this market or from competitors.
6. Provide 3 to 5 'recommendations' for the startup to succeed.
7. Identify and detail 5 to 10 competitors ('competitors').
   - For each competitor, include: name, description, website (if known, else empty string), competitorType (Direct, Indirect, Replacement), threatLevel (Low, Medium, High, Critical).
   - Describe their targetAudience, valueProposition, pricingStrategy, and marketingStrategy.
   - List 3-5 strengths, 3-5 weaknesses, and 3-5 keyFeatures.
   - Summarize their differentiation and marketShare.

Ensure your JSON strictly matches this schema, with no additional markdown formatting outside the JSON block.
`;
}
