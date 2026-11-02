export const DEFAULT_POST_AUTH_PATH = "/dashboard";

export function getSafePostAuthPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return DEFAULT_POST_AUTH_PATH;
  }

  return value;
}
