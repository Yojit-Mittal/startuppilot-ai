import { AiServiceError } from "@/services/ai/errors";
import { personaArraySchema, type PersonaValues } from "@/lib/personas/validation";

export class PersonaResponseParser {
  static parse(rawText: string): PersonaValues[] {
    const jsonText = this.extractJsonArray(rawText);
    let parsed: unknown;

    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new AiServiceError("Gemini returned invalid persona JSON.", "invalid_json");
    }

    const result = personaArraySchema.safeParse(parsed);
    if (!result.success) {
      throw new AiServiceError(
        "Gemini returned malformed persona data.",
        "invalid_response"
      );
    }

    return result.data;
  }

  private static extractJsonArray(rawText: string): string {
    const trimmed = rawText.trim();

    // Direct array
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) return trimmed;

    // Wrapped in code fence
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch?.[1]) {
      const inner = fenceMatch[1].trim();
      const firstBracket = inner.indexOf("[");
      const lastBracket = inner.lastIndexOf("]");
      if (firstBracket >= 0 && lastBracket > firstBracket) {
        return inner.slice(firstBracket, lastBracket + 1);
      }
    }

    // Embedded array
    const firstBracket = trimmed.indexOf("[");
    const lastBracket = trimmed.lastIndexOf("]");
    if (firstBracket >= 0 && lastBracket > firstBracket) {
      return trimmed.slice(firstBracket, lastBracket + 1);
    }

    throw new AiServiceError(
      "Gemini returned a non-array persona response.",
      "invalid_json"
    );
  }
}
