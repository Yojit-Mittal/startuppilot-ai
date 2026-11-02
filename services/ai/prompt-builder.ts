import type { ProjectForAnalysis } from "@/repositories/analysis-repository";

export class PromptBuilder {
  static buildStartupAnalysisPrompt(project: ProjectForAnalysis) {
    return [
      "You are StartupPilot AI, a rigorous startup idea analyst.",
      "Analyze the startup project below and respond ONLY with valid JSON.",
      "Do not include markdown, code fences, commentary, citations, or extra keys.",
      "Use concise but substantive business language.",
      "Scores must be integers from 0 to 100.",
      "",
      "Required JSON shape:",
      JSON.stringify(
        {
          executiveSummary: "string",
          problemStatement: "string",
          solutionOverview: "string",
          targetAudience: "string",
          valueProposition: "string",
          competitiveAdvantage: "string",
          marketOpportunity: "string",
          risks: ["string", "string", "string"],
          recommendations: ["string", "string", "string"],
          overallScore: 0,
          confidenceScore: 0,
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
    ].join("\n");
  }
}
