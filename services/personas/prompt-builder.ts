import type { StartupAnalysis, LeanCanvas } from "@prisma/client";
import type { ProjectForAnalysis } from "@/repositories/analysis-repository";

export class PersonaPromptBuilder {
  static build(
    project: ProjectForAnalysis,
    analysis?: StartupAnalysis | null,
    leanCanvas?: LeanCanvas | null
  ): string {
    return [
      "You are StartupPilot AI, generating detailed customer personas for a startup project.",
      "Respond ONLY with a valid JSON array of 3 to 5 persona objects.",
      "Do not include markdown, code fences, commentary, or extra keys.",
      "Each field must be a non-empty string. Optional fields (companySize, industry) may be empty strings if not applicable.",
      "",
      "Required JSON shape for each persona object:",
      JSON.stringify(
        {
          personaName: "string — a realistic full name",
          ageRange: "string — e.g. '28–34'",
          gender: "string — e.g. 'Female'",
          occupation: "string — job title",
          location: "string — city, country",
          education: "string — e.g. 'Bachelor in Computer Science'",
          incomeRange: "string — e.g. '$60k–$90k/yr'",
          companySize: "string — e.g. '11–50 employees' (or empty if consumer persona)",
          industry: "string — sector (or empty if not applicable)",
          bio: "string — 2–3 sentence narrative describing the person",
          goals: "string — bullet-style list of 3–5 professional or personal goals",
          painPoints: "string — bullet-style list of 3–5 problems they face",
          motivations: "string — what drives their decisions",
          behaviours: "string — typical buying and usage behaviours",
          preferredChannels: "string — marketing channels they use daily",
          buyingTriggers: "string — what would convince them to buy",
          objections: "string — typical concerns or blockers before buying",
          preferredContent: "string — content formats and topics they prefer",
          technologyUsage: "string — tools, platforms, and devices they rely on",
          personalityTraits: "string — 5–6 adjective-based traits",
          quote: "string — a first-person representative quote from this persona",
          avatarSeed: "string — a stable unique short slug like 'persona-alex-m-28'",
        },
        null,
        2
      ),
      "",
      "Startup project:",
      `Name: ${project.startupName}`,
      `Tagline: ${project.tagline}`,
      `Description: ${project.description}`,
      `Industry: ${project.industry}`,
      `Country: ${project.country}`,
      `Stage: ${project.startupStage}`,
      project.website ? `Website: ${project.website}` : "",
      "",
      analysis
        ? [
            "Latest AI startup analysis:",
            `Target Audience: ${analysis.targetAudience}`,
            `Value Proposition: ${analysis.valueProposition}`,
            `Problem Statement: ${analysis.problemStatement}`,
            `Solution Overview: ${analysis.solutionOverview}`,
            `Competitive Advantage: ${analysis.competitiveAdvantage}`,
          ].join("\n")
        : "No prior AI startup analysis available.",
      "",
      leanCanvas
        ? [
            "Lean Canvas context:",
            `Problem: ${leanCanvas.problem}`,
            `Customer Segments: ${leanCanvas.customerSegments}`,
            `Unique Value Proposition: ${leanCanvas.uniqueValueProposition}`,
            `Channels: ${leanCanvas.channels}`,
            `Revenue Streams: ${leanCanvas.revenueStreams}`,
          ].join("\n")
        : "No Lean Canvas available.",
      "",
      "Generate 3 to 5 distinct, realistic customer personas targeting different segments of this startup's audience.",
      "Return ONLY the JSON array. No other text.",
    ]
      .filter(Boolean)
      .join("\n");
  }
}
