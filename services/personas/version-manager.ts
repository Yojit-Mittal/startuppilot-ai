import { PersonaRepository } from "@/repositories/persona-repository";

export class PersonaVersionManager {
  static getNextVersion(projectId: string) {
    return PersonaRepository.getNextVersion(projectId);
  }

  static getVersionHistory(projectId: string) {
    return PersonaRepository.getVersionHistory(projectId);
  }

  static restoreVersion(projectId: string, fromVersion: number) {
    return PersonaRepository.restoreVersion(projectId, fromVersion);
  }

  static deleteVersion(projectId: string, analysisVersion: number) {
    return PersonaRepository.deleteVersion(projectId, analysisVersion);
  }
}
