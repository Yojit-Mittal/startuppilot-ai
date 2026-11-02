import { personaArraySchema, personaUpdateSchema } from "@/lib/personas/validation";

export class PersonaValidationService {
  static validateArray(input: unknown) {
    return personaArraySchema.safeParse(input);
  }

  static validateUpdate(input: unknown) {
    return personaUpdateSchema.safeParse(input);
  }
}
