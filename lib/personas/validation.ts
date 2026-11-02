import { z } from "zod";
import { PERSONA_SORT_OPTIONS } from "@/lib/personas/constants";

const shortStr = (max: number) =>
  z.string().trim().min(1, "Required").max(max, `Max ${max} characters`);

const longStr = z
  .string()
  .trim()
  .min(10, "Must be at least 10 characters")
  .max(3000, "Max 3,000 characters");

const optionalShortStr = (max: number) =>
  z.string().trim().max(max, `Max ${max} characters`).optional();

export const personaSchema = z.object({
  personaName:       shortStr(120),
  ageRange:          shortStr(40),
  gender:            shortStr(40),
  occupation:        shortStr(120),
  location:          shortStr(120),
  education:         shortStr(120),
  incomeRange:       shortStr(80),
  companySize:       optionalShortStr(80),
  industry:          optionalShortStr(80),
  bio:               longStr,
  goals:             longStr,
  painPoints:        longStr,
  motivations:       longStr,
  behaviours:        longStr,
  preferredChannels: longStr,
  buyingTriggers:    longStr,
  objections:        longStr,
  preferredContent:  longStr,
  technologyUsage:   longStr,
  personalityTraits: longStr,
  quote:             longStr,
  avatarSeed:        shortStr(80),
});

export const personaUpdateSchema = personaSchema.partial();

export const personaArraySchema = z
  .array(personaSchema)
  .min(1, "At least one persona is required")
  .max(5, "Maximum 5 personas allowed");

export const personaIdSchema = z.string().uuid("Invalid persona id");

export const personaQuerySchema = z.object({
  personaVersion: z.coerce.number().int().min(1).optional().catch(undefined),
  search:         z.string().trim().max(120).optional().catch(undefined),
  sort:           z.enum(PERSONA_SORT_OPTIONS).optional().catch("newest"),
});

export type PersonaValues    = z.infer<typeof personaSchema>;
export type PersonaUpdateValues = z.infer<typeof personaUpdateSchema>;
export type PersonaQueryValues  = z.infer<typeof personaQuerySchema>;
