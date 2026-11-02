import { AiServiceError } from "@/services/ai/errors";
import { leanCanvasSchema, type LeanCanvasValues } from "@/lib/lean-canvas/validation";

export class ResponseParser {
  static parse(rawText: string): LeanCanvasValues {
    const jsonText = this.extractJson(rawText);
    let parsed: unknown;

    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new AiServiceError("Gemini returned invalid Lean Canvas JSON.", "invalid_json");
    }

    const result = leanCanvasSchema.safeParse(parsed);
    if (!result.success) {
      throw new AiServiceError("Gemini returned malformed Lean Canvas data.", "invalid_response");
    }

    return result.data;
  }

  private static extractJson(rawText: string) {
    const trimmed = rawText.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) return trimmed.slice(firstBrace, lastBrace + 1);

    throw new AiServiceError("Gemini returned a non-JSON Lean Canvas response.", "invalid_json");
  }
}
