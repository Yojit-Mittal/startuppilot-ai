import { describe, expect, it } from "vitest";
import { DEFAULT_POST_AUTH_PATH, getSafePostAuthPath } from "@/lib/auth/redirects";

describe("getSafePostAuthPath", () => {
  it("uses the dashboard when no post-auth destination is provided", () => {
    expect(getSafePostAuthPath(undefined)).toBe(DEFAULT_POST_AUTH_PATH);
  });

  it("preserves safe in-app destinations", () => {
    expect(getSafePostAuthPath("/dashboard/projects?tab=analysis")).toBe("/dashboard/projects?tab=analysis");
  });

  it("rejects external and malformed destinations", () => {
    expect(getSafePostAuthPath("//example.com")).toBe(DEFAULT_POST_AUTH_PATH);
    expect(getSafePostAuthPath("https://example.com")).toBe(DEFAULT_POST_AUTH_PATH);
    expect(getSafePostAuthPath("/\\example.com")).toBe(DEFAULT_POST_AUTH_PATH);
  });
});
