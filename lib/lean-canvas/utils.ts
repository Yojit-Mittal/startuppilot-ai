import type { LeanCanvas } from "@prisma/client";

export type SerializedLeanCanvas = Omit<LeanCanvas, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export function serializeLeanCanvas(canvas: LeanCanvas): SerializedLeanCanvas {
  return {
    ...canvas,
    createdAt: canvas.createdAt.toISOString(),
    updatedAt: canvas.updatedAt.toISOString(),
  };
}

export function formatCanvasDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
