import { generateStrategyOutputSchema, type GenerateStrategyOutput } from "@/lib/strategy/validation";

export function parseStrategyResponse(response: string): GenerateStrategyOutput {
  try {
    let jsonStr = response.trim();
    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.replace(/^```json\n/, "").replace(/\n```$/, "");
    } else if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/^```\n/, "").replace(/\n```$/, "");
    }

    const parsed = JSON.parse(jsonStr);
    const normalized = {
      ...parsed,
      swot: parsed.swot ?? parsed.swotAnalysis,
      businessModel: parsed.businessModel ?? parsed.businessModelCanvas,
      porterForces: parsed.porterForces ?? parsed.portersFiveForces,
      pestel: parsed.pestel ?? parsed.pestelAnalysis,
    };
    const validated = generateStrategyOutputSchema.parse(normalized);

    return validated;
  } catch (error) {
    console.error("Failed to parse Gemini strategy response:", error);
    throw new Error("Invalid response format from AI. Please try again.");
  }
}
