import { AiServiceError } from '@/services/ai/errors';
import { generateMarketOpportunityOutputSchema, type GenerateMarketOpportunityOutput } from '@/lib/market-opportunity/validation';

export function parseMarketOpportunityResponse(rawText: string): GenerateMarketOpportunityOutput {
  try {
    let cleaned = rawText.trim();
    if (cleaned.startsWith('\`\`\`json')) {
      cleaned = cleaned.replace(/^\`\`\`json\n?/, '').replace(/\n?\`\`\`$/, '');
    } else if (cleaned.startsWith('\`\`\`')) {
      cleaned = cleaned.replace(/^\`\`\`\n?/, '').replace(/\n?\`\`\`$/, '');
    }

    const parsed = JSON.parse(cleaned);
    return generateMarketOpportunityOutputSchema.parse(parsed);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AiServiceError('Failed to parse AI response as valid JSON.', 'invalid_json');
    }
    throw new AiServiceError('The AI response did not match the expected schema.', 'invalid_response');
  }
}
