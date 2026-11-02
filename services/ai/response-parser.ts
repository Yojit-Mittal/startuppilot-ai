import { z } from "zod";
import { AiServiceError } from "@/services/ai/errors";

export const geminiAnalysisSchema = z.object({
  executiveSummary: z.string().trim().min(40).max(2500),
  problemStatement: z.string().trim().min(30).max(2500),
  solutionOverview: z.string().trim().min(30).max(2500),
  targetAudience: z.string().trim().min(20).max(2000),
  valueProposition: z.string().trim().min(20).max(2000),
  competitiveAdvantage: z.string().trim().min(20).max(2000),
  marketOpportunity: z.string().trim().min(20).max(2500),
  risks: z.array(z.string().trim().min(8).max(500)).min(3).max(8),
  recommendations: z.array(z.string().trim().min(8).max(500)).min(3).max(8),
  overallScore: z.number().int().min(0).max(100),
  confidenceScore: z.number().int().min(0).max(100),
});

export type GeminiAnalysis = z.infer<typeof geminiAnalysisSchema>;

export class ResponseParser {
  static parse(rawText: string): GeminiAnalysis {
    const jsonText = this.extractJson(rawText);
    let parsed: unknown;

    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new AiServiceError("Gemini returned invalid JSON.", "invalid_json");
    }

    const result = geminiAnalysisSchema.safeParse(parsed);
    if (!result.success) {
      throw new AiServiceError("Gemini returned malformed analysis data.", "invalid_response");
    }

    return result.data;
  }

  private static extractJson(rawText: string) {
    const trimmed = rawText.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return trimmed.slice(firstBrace, lastBrace + 1);
    }

    throw new AiServiceError("Gemini returned a non-JSON response.", "invalid_json");
  }
}
