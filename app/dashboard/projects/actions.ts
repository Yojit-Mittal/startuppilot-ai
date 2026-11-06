"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { ProjectRepository } from "@/repositories/project-repository";
import {
  projectFormSchema,
  projectIdSchema,
  projectListQuerySchema,
} from "@/lib/projects/validation";
import { serializeProject } from "@/lib/projects/utils";
import { NotificationService } from "@/services/notifications";
import { ActivityRepository } from "@/repositories/activity-repository";
import { LoggingService } from "@/services/system/logging-service";

export type ProjectActionState = {
  ok: boolean;
  message: string;
  projectId?: string;
  fieldErrors?: Record<string, string[]>;
};

export type DashboardOverviewState =
  | {
      available: true;
      recentProjects: ReturnType<typeof serializeProject>[];
      activeProjectCount: number;
      favoriteProjectCount: number;
      archivedProjectCount: number;
    }
  | { available: false };

function authSnapshot(user: Awaited<ReturnType<typeof requireAuth>>) {
  const metadata = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email,
    name:
      typeof metadata.full_name === "string"
        ? metadata.full_name
        : typeof metadata.name === "string"
          ? metadata.name
          : null,
    image: typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
  };
}

function refreshProjects(projectId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  if (projectId) {
    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath(`/dashboard/projects/${projectId}/edit`);
  }
}

export async function getProjects(input: unknown) {
  const user = await requireAuth("/dashboard/projects");
  await ProjectRepository.ensureUser(authSnapshot(user));
  const query = projectListQuerySchema.parse(input);
  const result = await ProjectRepository.list(user.id, query);

  return {
    ...result,
    projects: result.projects.map(serializeProject),
  };
}

export async function getDashboardOverview(): Promise<DashboardOverviewState> {
  const user = await requireAuth("/dashboard");

  try {
    await ProjectRepository.ensureUser(authSnapshot(user));
    const overview = await ProjectRepository.dashboardOverview(user.id);

    return {
      available: true,
      recentProjects: overview.recentProjects.map(serializeProject),
      activeProjectCount: overview.activeProjectCount,
      favoriteProjectCount: overview.favoriteProjectCount,
      archivedProjectCount: overview.archivedProjectCount,
    };
  } catch (error) {
    LoggingService.error("error", "Dashboard project data is unavailable.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
      prismaCode:
        typeof error === "object" && error && "code" in error ? String(error.code) : undefined,
    });
    return { available: false };
  }
}

export async function getProjectById(projectId: string) {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);

  if (!id.success) return null;

  await ProjectRepository.ensureUser(authSnapshot(user));
  const project = await ProjectRepository.findByIdForUser(user.id, id.data);

  return project ? serializeProject(project) : null;
}

export async function createProject(input: unknown): Promise<ProjectActionState> {
  const user = await requireAuth("/dashboard/projects/new");
  await ProjectRepository.ensureUser(authSnapshot(user));
  const parsed = projectFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const conflict = await ProjectRepository.findNameConflict(user.id, parsed.data.startupName);
  if (conflict) {
    return {
      ok: false,
      message: "A project with this startup name already exists.",
      fieldErrors: { startupName: ["You already have a project with this startup name."] },
    };
  }

  const project = await ProjectRepository.create(user.id, parsed.data);
  await ActivityRepository.create({
    userId: user.id,
    projectId: project.id,
    eventType: "Project Created",
    message: `${project.startupName} was created.`,
  });
  refreshProjects(project.id);

  return {
    ok: true,
    message: "Project created.",
    projectId: project.id,
  };
}

export async function updateProject(
  projectId: string,
  input: unknown
): Promise<ProjectActionState> {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);

  if (!id.success) {
    return { ok: false, message: "Invalid project id." };
  }

  await ProjectRepository.ensureUser(authSnapshot(user));
  const parsed = projectFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const conflict = await ProjectRepository.findNameConflict(
    user.id,
    parsed.data.startupName,
    id.data
  );
  if (conflict) {
    return {
      ok: false,
      message: "A project with this startup name already exists.",
      fieldErrors: { startupName: ["You already have a project with this startup name."] },
    };
  }

  const project = await ProjectRepository.update(user.id, id.data, parsed.data);
  if (!project) return { ok: false, message: "Project not found." };

  await ActivityRepository.create({
    userId: user.id,
    projectId: project.id,
    eventType: "Project Edited",
    message: `${project.startupName} was updated.`,
  });
  refreshProjects(project.id);

  return {
    ok: true,
    message: "Project updated.",
    projectId: project.id,
  };
}

export async function deleteProject(projectId: string): Promise<ProjectActionState> {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return { ok: false, message: "Invalid project id." };

  const project = await ProjectRepository.softDelete(user.id, id.data);
  if (!project) return { ok: false, message: "Project not found." };

  refreshProjects(project.id);
  return { ok: true, message: "Project moved to deleted projects.", projectId: project.id };
}

export async function restoreProject(projectId: string): Promise<ProjectActionState> {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return { ok: false, message: "Invalid project id." };

  const project = await ProjectRepository.restore(user.id, id.data);
  if (!project) return { ok: false, message: "Project not found." };

  refreshProjects(project.id);
  return { ok: true, message: "Project restored.", projectId: project.id };
}

export async function archiveProject(
  projectId: string,
  archived: boolean
): Promise<ProjectActionState> {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return { ok: false, message: "Invalid project id." };

  const project = await ProjectRepository.setArchived(user.id, id.data, archived);
  if (!project) return { ok: false, message: "Project not found." };

  if (archived) {
    await NotificationService.info(
      user.id,
      "Project archived",
      `${project.startupName} was archived.`,
      `/dashboard/projects/${project.id}`,
      { projectId: project.id }
    );
  }

  refreshProjects(project.id);
  return {
    ok: true,
    message: archived ? "Project archived." : "Project restored from archive.",
    projectId: project.id,
  };
}

export async function favoriteProject(
  projectId: string,
  favorite: boolean
): Promise<ProjectActionState> {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return { ok: false, message: "Invalid project id." };

  const project = await ProjectRepository.setFavorite(user.id, id.data, favorite);
  if (!project) return { ok: false, message: "Project not found." };

  refreshProjects(project.id);
  return {
    ok: true,
    message: favorite ? "Project added to favorites." : "Project removed from favorites.",
    projectId: project.id,
  };
}
