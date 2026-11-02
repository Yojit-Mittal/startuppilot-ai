import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { FREE_GEMINI_MODELS, getFreeGeminiModels, isFreeGeminiModel } from "@/lib/ai/gemini";

const originalValue = process.env.GEMINI_FREE_MODELS;

afterEach(() => {
  if (originalValue === undefined) delete process.env.GEMINI_FREE_MODELS;
  else process.env.GEMINI_FREE_MODELS = originalValue;
});

describe("free Gemini model configuration", () => {
  it("uses the pinned free-model priority by default", () => {
    delete process.env.GEMINI_FREE_MODELS;
    expect(getFreeGeminiModels()).toEqual([...FREE_GEMINI_MODELS]);
  });

  it("permits only a reordered or narrowed approved allowlist", () => {
    process.env.GEMINI_FREE_MODELS = "gemini-3.1-flash-lite,gemini-3.8-flash";
    expect(getFreeGeminiModels()).toEqual(["gemini-3.1-flash-lite", "gemini-3.8-flash"]);
    expect(isFreeGeminiModel("gemini-4-argon")).toBe(false);
  });

  it("fails closed when configuration includes a paid or unapproved model", () => {
    process.env.GEMINI_FREE_MODELS = "gemini-3.8-flash,gemini-4-argon";
    expect(() => getFreeGeminiModels()).toThrow("approved free-model allowlist");
  });
});
