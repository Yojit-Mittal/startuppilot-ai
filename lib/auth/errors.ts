function extractErrorDetails(error: unknown): { message: string; code?: string } {
  if (error instanceof Error) {
    const code = "code" in error && typeof error.code === "string" ? error.code : undefined;
    return { message: error.message, code };
  }
  if (error && typeof error === "object") {
    const record = error as Record<string, unknown>;
    return {
      message: typeof record.message === "string" ? record.message : "",
      code: typeof record.code === "string" ? record.code : undefined,
    };
  }
  return { message: typeof error === "string" ? error : "" };
}

export function getAuthErrorMessage(error: unknown) {
  const { message, code } = extractErrorDetails(error);
  const normalized = message.toLowerCase();

  if (code === "P2002" || code === "user_already_exists" || code === "email_exists") {
    return "An account with this email already exists. Try signing in.";
  }
  if (normalized.includes("invalid login credentials")) return "The email or password is incorrect.";
  if (normalized.includes("email not confirmed")) return "Please verify your email before signing in.";
  if (
    normalized.includes("user already registered") ||
    normalized.includes("already been registered") ||
    normalized.includes("already exists")
  ) {
    return "An account with this email already exists. Try signing in.";
  }
  if (normalized.includes("password should be at least")) return "Choose a stronger password and try again.";
  if (normalized.includes("rate limit") || code === "over_email_send_rate_limit") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (normalized.includes("error sending confirmation email") || normalized.includes("error sending recovery email")) {
    return "We could not send the verification email right now. Please wait a moment and try again.";
  }
  if (normalized.includes("expired") || normalized.includes("invalid token")) return "This link has expired. Please request a new one.";
  if (normalized.includes("network") || normalized.includes("fetch")) return "We could not reach the authentication service. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}
