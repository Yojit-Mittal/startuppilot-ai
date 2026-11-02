import { leanCanvasSchema, leanCanvasUpdateSchema } from "@/lib/lean-canvas/validation";

export class ValidationService {
  static validateCanvas(input: unknown) {
    return leanCanvasSchema.safeParse(input);
  }

  static validateUpdate(input: unknown) {
    return leanCanvasUpdateSchema.safeParse(input);
  }
}
