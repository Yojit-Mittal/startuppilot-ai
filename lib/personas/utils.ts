import type { CustomerPersona } from "@prisma/client";

export type SerializedPersona = Omit<CustomerPersona, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export function serializePersona(persona: CustomerPersona): SerializedPersona {
  return {
    ...persona,
    createdAt: persona.createdAt.toISOString(),
    updatedAt: persona.updatedAt.toISOString(),
  };
}

export function formatPersonaDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

/** Parses a string field that may hold bullet-like lines into an array for display */
export function parseLines(value: string): string[] {
  return value
    .split(/\n|•|–|-/)
    .map((line) => line.trim())
    .filter(Boolean);
}
