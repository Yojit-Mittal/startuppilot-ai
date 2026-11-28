"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { serializePersona } from "@/lib/personas/utils";
import { personaIdSchema, personaQuerySchema, personaUpdateSchema } from "@/lib/personas/validation";
import { projectIdSchema } from "@/lib/projects/validation";
import { AnalysisRepository } from "@/repositories/analysis-repository";
import { PersonaRepository } from "@/repositories/persona-repository";
import { PersonaService, PersonaVersionManager } from "@/services/personas";
import { toFriendlyAiError } from "@/services/ai";
import { refreshHealthAfterMutation } from "@/services/health";
import type { ProjectPermission } from "@prisma/client";

export type PersonaActionState = {
  ok: boolean;
  message: string;
  personaId?: string;
  analysisVersion?: number;
  fieldErrors?: Record<string, string[]>;
};

// ── Helpers ──────────────────────────────────────────────────────────────────

async function requireOwnedProject(projectId: string, permission: ProjectPermission = "READ") {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return null;
  return AnalysisRepository.findProjectForUser(user.id, id.data, permission);
}

async function requireOwnedPersona(personaId: string) {
  const user = await requireAuth("/dashboard/projects");
  const id = personaIdSchema.safeParse(personaId);
  if (!id.success) return null;
  return PersonaRepository.verifyOwnership(id.data, user.id);
}

function revalidateProject(projectId: string) {
  revalidatePath(`/dashboard/projects/${projectId}`);
}

// ── Generate ─────────────────────────────────────────────────────────────────

export async function generatePersonas(projectId: string): Promise<PersonaActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");

  if (!project) return { ok: false, message: "Project not found." };
  if (project.deletedAt) {
    return { ok: false, message: "Restore this project before generating personas." };
  }

  try {
    const personas = await PersonaService.generate(project);
    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);

    return {
      ok: true,
      message: `${personas.length} customer personas generated.`,
      analysisVersion: personas[0]?.analysisVersion,
    };
  } catch (error) {
    return { ok: false, message: toFriendlyAiError(error) };
  }
}

// ── Read ─────────────────────────────────────────────────────────────────────

export async function getPersonas(projectId: string, rawQuery?: Record<string, unknown>) {
  const project = await requireOwnedProject(projectId, "READ");
  if (!project) return [];

  const query = personaQuerySchema.parse(rawQuery ?? {});

  let personas;
  if (query.personaVersion) {
    personas = await PersonaRepository.getByVersion(project.id, query.personaVersion);
  } else {
    const latestVersion = await PersonaRepository.getLatestVersion(project.id);
    personas = latestVersion > 0
      ? await PersonaRepository.getByVersion(project.id, latestVersion)
      : [];
  }

  // Client-side search filter
  if (query.search) {
    const term = query.search.toLowerCase();
    personas = personas.filter(
      (p) =>
        p.personaName.toLowerCase().includes(term) ||
        p.occupation.toLowerCase().includes(term) ||
        p.location.toLowerCase().includes(term)
    );
  }

  // Sort
  if (query.sort === "oldest") {
    personas = [...personas].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  } else if (query.sort === "alphabetical") {
    personas = [...personas].sort((a, b) => a.personaName.localeCompare(b.personaName));
  }

  return personas.map(serializePersona);
}

export async function getPersonaVersionHistory(projectId: string) {
  const project = await requireOwnedProject(projectId, "READ");
  if (!project) return [];
  return PersonaVersionManager.getVersionHistory(project.id);
}

// ── Update ───────────────────────────────────────────────────────────────────

export async function updatePersona(
  personaId: string,
  input: unknown
): Promise<PersonaActionState> {
  const persona = await requireOwnedPersona(personaId);
  if (!persona) return { ok: false, message: "Persona not found." };

  const parsed = personaUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await PersonaRepository.updateById(personaId, parsed.data);
    if (!updated) return { ok: false, message: "Persona not found." };

    await refreshHealthAfterMutation(persona.projectId);
    revalidateProject(persona.projectId);
    return { ok: true, message: "Persona saved.", personaId: updated.id };
  } catch {
    return { ok: false, message: "Unable to save persona. Please retry." };
  }
}

// ── Delete ───────────────────────────────────────────────────────────────────

export async function deletePersona(personaId: string): Promise<PersonaActionState> {
  const persona = await requireOwnedPersona(personaId);
  if (!persona) return { ok: false, message: "Persona not found." };

  try {
    await PersonaRepository.deleteById(personaId);
    await refreshHealthAfterMutation(persona.projectId);
    revalidateProject(persona.projectId);
    return { ok: true, message: "Persona deleted.", personaId };
  } catch {
    return { ok: false, message: "Unable to delete persona. Please retry." };
  }
}

// ── Duplicate ────────────────────────────────────────────────────────────────

export async function duplicatePersona(personaId: string): Promise<PersonaActionState> {
  const persona = await requireOwnedPersona(personaId);
  if (!persona) return { ok: false, message: "Persona not found." };

  try {
    const nextVersion = await PersonaVersionManager.getNextVersion(persona.projectId);
    const duplicate = await PersonaRepository.duplicate(personaId, nextVersion);
    if (!duplicate) return { ok: false, message: "Persona not found." };

    await refreshHealthAfterMutation(persona.projectId);
    revalidateProject(persona.projectId);
    return {
      ok: true,
      message: "Persona duplicated.",
      personaId: duplicate.id,
      analysisVersion: duplicate.analysisVersion,
    };
  } catch {
    return { ok: false, message: "Unable to duplicate persona. Please retry." };
  }
}

// ── Version management ───────────────────────────────────────────────────────

export async function restorePersonaVersion(
  projectId: string,
  fromVersion: number
): Promise<PersonaActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");
  if (!project) return { ok: false, message: "Project not found." };

  try {
    const restored = await PersonaVersionManager.restoreVersion(project.id, fromVersion);
    if (restored.length === 0) return { ok: false, message: "Version not found." };

    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);
    return {
      ok: true,
      message: `Restored ${restored.length} persona(s) from version ${fromVersion}.`,
      analysisVersion: restored[0]?.analysisVersion,
    };
  } catch {
    return { ok: false, message: "Unable to restore version. Please retry." };
  }
}

export async function deletePersonaVersion(
  projectId: string,
  version: number
): Promise<PersonaActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");
  if (!project) return { ok: false, message: "Project not found." };

  try {
    const count = await PersonaVersionManager.deleteVersion(project.id, version);
    if (count === 0) return { ok: false, message: "Version not found." };

    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);
    return { ok: true, message: `Version ${version} deleted (${count} persona(s) removed).` };
  } catch {
    return { ok: false, message: "Unable to delete version. Please retry." };
  }
}
