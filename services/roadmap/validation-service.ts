import { executionRoadmapSchema, type ExecutionRoadmapValues } from '@/lib/roadmap/validation';
import { AiServiceError } from '@/services/ai/errors';

export class RoadmapValidationService {
  static validateAiResponse(value: unknown): ExecutionRoadmapValues {
    const result = executionRoadmapSchema.safeParse(value);
    if (!result.success) {
      throw new AiServiceError('Roadmap response did not match the required structure.', 'invalid_json');
    }
    return result.data;
  }
}
