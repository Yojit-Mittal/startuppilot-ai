export class AiServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "missing_api_key"
      | "timeout"
      | "rate_limited"
      | "free_capacity_exhausted"
      | "project_quota_exhausted"
      | "billing_required"
      | "authentication_failed"
      | "permission_denied"
      | "invalid_request"
      | "model_unavailable"
      | "configuration_error"
      | "network_error"
      | "empty_response"
      | "invalid_json"
      | "invalid_response"
      | "gemini_unavailable"
      | "gemini_error"
      | "database_error"
  ) {
    super(message);
    this.name = "AiServiceError";
  }
}

export function toFriendlyAiError(error: unknown) {
  if (error instanceof AiServiceError) {
    if (error.code === "missing_api_key") return "Gemini is not configured. Add GEMINI_API_KEY to .env.local and restart the app.";
    if (error.code === "timeout") return "Gemini took too long to respond. Please try again.";
    if (error.code === "rate_limited") return "Gemini rate limit reached. Please wait a moment and retry.";
    if (error.code === "free_capacity_exhausted") return "Free Gemini capacity is currently unavailable. Please try again later.";
    if (error.code === "project_quota_exhausted") return "The Gemini free-tier quota for this project is currently unavailable. Please try again later.";
    if (error.code === "billing_required") return "Gemini requires a billing-enabled configuration for this request. No paid fallback was used.";
    if (error.code === "authentication_failed") return "Gemini authentication failed. Check the server-side Gemini configuration.";
    if (error.code === "permission_denied") return "This Gemini project does not have permission to use the requested model.";
    if (error.code === "invalid_request") return "The Gemini request could not be processed. Please try again with different input.";
    if (error.code === "model_unavailable") return "The configured Gemini model is currently unavailable.";
    if (error.code === "configuration_error") return "Gemini free-model configuration is invalid.";
    if (error.code === "empty_response") return "Gemini returned an empty response. Please retry.";
    if (error.code === "invalid_json" || error.code === "invalid_response") return "Gemini returned an unexpected response. Please retry.";
    if (error.code === "network_error") return "Unable to reach Gemini right now. Check your connection and retry.";
    if (error.code === "gemini_unavailable") return "Gemini is temporarily unavailable. Please retry in a moment.";
    if (error.code === "database_error") return "The analysis was generated but could not be saved. Please retry.";
    return error.message;
  }

  return "AI analysis failed. Please retry.";
}
