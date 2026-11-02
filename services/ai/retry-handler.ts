import { AiServiceError } from "@/services/ai/errors";

export class RetryHandler {
  static async onceOnValidationFailure<T>(operation: () => Promise<T>) {
    try {
      return await operation();
    } catch (error) {
      if (
        error instanceof AiServiceError &&
        (error.code === "invalid_json" || error.code === "invalid_response")
      ) {
        return operation();
      }

      throw error;
    }
  }
}
