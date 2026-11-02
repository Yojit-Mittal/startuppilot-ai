import "server-only";

import { GoogleGenAI } from "@google/genai";

export const FREE_GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;

export type FreeGeminiModel = (typeof FREE_GEMINI_MODELS)[number];

export function isFreeGeminiModel(value: string): value is FreeGeminiModel {
  return (FREE_GEMINI_MODELS as readonly string[]).includes(value);
}

/**
 * Returns the only models this application may send requests to. The optional
 * environment value can reorder or narrow the list, but can never add a model
 * outside the reviewed free-tier allowlist.
 */
export function getFreeGeminiModels(value = process.env.GEMINI_FREE_MODELS): FreeGeminiModel[] {
  if (!value?.trim()) return [...FREE_GEMINI_MODELS];

  const configured = value
    .split(",")
    .map((model) => model.trim())
    .filter(Boolean);
  const unknownModels = configured.filter((model) => !isFreeGeminiModel(model));

  if (unknownModels.length) {
    throw new Error("GEMINI_FREE_MODELS contains a model outside the approved free-model allowlist.");
  }

  const models = [...new Set(configured)] as FreeGeminiModel[];
  if (!models.length) {
    throw new Error("GEMINI_FREE_MODELS must contain at least one approved free model.");
  }

  return models;
}

export function createGeminiSdkClient(apiKey: string) {
  return new GoogleGenAI({ apiKey });
}
