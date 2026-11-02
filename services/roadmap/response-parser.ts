import { ExecutionRoadmapValues } from '@/lib/roadmap/validation';
import { AiServiceError } from '@/services/ai/errors';
import { RoadmapValidationService } from './validation-service';

export function parseRoadmapResponse(rawText: string): ExecutionRoadmapValues {
  try {
    let jsonString = rawText.trim();
    
    // Handle markdown fences
    if (jsonString.startsWith('```')) {
      const match = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (match && match[1]) {
        jsonString = match[1].trim();
      }
    }
    
    // Find first { and last }
    const startIndex = jsonString.indexOf('{');
    const endIndex = jsonString.lastIndexOf('}');
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
      jsonString = jsonString.substring(startIndex, endIndex + 1);
    }
    
    const parsed = JSON.parse(jsonString);
    return RoadmapValidationService.validateAiResponse(parsed);
  } catch (error) {
    if (error instanceof AiServiceError) throw error;
    throw new AiServiceError('Failed to parse AI response as JSON', 'invalid_response');
  }
}
