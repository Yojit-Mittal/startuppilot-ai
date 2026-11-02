import { LeanCanvasRepository } from "@/repositories/lean-canvas-repository";

export class VersionManager {
  static getNextVersion(projectId: string) {
    return LeanCanvasRepository.getNextVersion(projectId);
  }

  static restoreVersion(projectId: string, analysisVersion: number) {
    return LeanCanvasRepository.restore(projectId, analysisVersion);
  }
}
