export function getAuthErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "The email or password is incorrect.";
  if (normalized.includes("email not confirmed")) return "Please verify your email before signing in.";
  if (normalized.includes("user already registered")) return "An account with this email already exists. Try signing in.";
  if (normalized.includes("password should be at least")) return "Choose a stronger password and try again.";
  if (normalized.includes("rate limit")) return "Too many attempts. Please wait a moment and try again.";
  if (normalized.includes("expired") || normalized.includes("invalid token")) return "This link has expired. Please request a new one.";
  if (normalized.includes("network") || normalized.includes("fetch")) return "We could not reach the authentication service. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}
