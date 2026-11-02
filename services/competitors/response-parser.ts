import { generateCompetitorsOutputSchema, type GenerateCompetitorsOutput } from "@/lib/competitors/validation";

export function parseCompetitorAnalysisResponse(response: string): GenerateCompetitorsOutput {
  try {
    // Attempt to extract JSON from markdown if Gemini wraps it
    let jsonStr = response.trim();
    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.replace(/^```json\n/, "").replace(/\n```$/, "");
    } else if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/^```\n/, "").replace(/\n```$/, "");
    }

    const parsed = JSON.parse(jsonStr);
    const validated = generateCompetitorsOutputSchema.parse(parsed);

    return validated;
  } catch (error) {
    console.error("Failed to parse Gemini competitor analysis response:", error);
    throw new Error("Invalid response format from AI. Please try again.");
  }
}
