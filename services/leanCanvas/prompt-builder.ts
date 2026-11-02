import type { StartupAnalysis } from "@prisma/client";
import type { ProjectForAnalysis } from "@/repositories/analysis-repository";

export class PromptBuilder {
  static buildLeanCanvasPrompt(project: ProjectForAnalysis, analysis?: StartupAnalysis | null) {
    return [
      "You are StartupPilot AI, generating a standard Lean Canvas for a startup project.",
      "Respond ONLY with valid JSON. Do not include markdown, code fences, commentary, or extra keys.",
      "Each field should be practical, export-ready, and written as concise bullet-style prose inside a single string.",
      "Do not generate SWOT, personas, TAM/SAM/SOM, reports, charts, or business model canvas content.",
      "",
      "Required JSON shape:",
      JSON.stringify(
        {
          problem: "string",
          customerSegments: "string",
          uniqueValueProposition: "string",
          solution: "string",
          channels: "string",
          revenueStreams: "string",
          costStructure: "string",
          keyMetrics: "string",
          unfairAdvantage: "string",
        },
        null,
        2
      ),
      "",
      "Startup project:",
      `Startup Name: ${project.startupName}`,
      `Tagline: ${project.tagline}`,
      `Description: ${project.description}`,
      `Industry: ${project.industry}`,
      `Country: ${project.country}`,
      `Stage: ${project.startupStage}`,
      project.website ? `Website: ${project.website}` : "Website: Not provided",
      "",
      "Latest AI startup analysis:",
      analysis
        ? [
            `Executive Summary: ${analysis.executiveSummary}`,
            `Problem Statement: ${analysis.problemStatement}`,
            `Solution Overview: ${analysis.solutionOverview}`,
            `Target Audience: ${analysis.targetAudience}`,
            `Value Proposition: ${analysis.valueProposition}`,
            `Competitive Advantage: ${analysis.competitiveAdvantage}`,
            `Market Opportunity: ${analysis.marketOpportunity}`,
            `Risks: ${analysis.risks.join("; ")}`,
            `Recommendations: ${analysis.recommendations.join("; ")}`,
          ].join("\n")
        : "No prior AI startup analysis is available. Generate the canvas from the project profile only.",
    ].join("\n");
  }
}
