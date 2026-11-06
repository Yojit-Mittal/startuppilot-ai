import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  activityCreate: vi.fn(),
  dashboardOverview: vi.fn(),
  ensureUser: vi.fn(),
  findNameConflict: vi.fn(),
  projectCreate: vi.fn(),
  revalidatePath: vi.fn(),
  requireAuth: vi.fn(),
  logError: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/auth/session", () => ({ requireAuth: mocks.requireAuth }));
vi.mock("@/repositories/project-repository", () => ({
  ProjectRepository: {
    create: mocks.projectCreate,
    dashboardOverview: mocks.dashboardOverview,
    ensureUser: mocks.ensureUser,
    findNameConflict: mocks.findNameConflict,
  },
}));
vi.mock("@/repositories/activity-repository", () => ({
  ActivityRepository: { create: mocks.activityCreate },
}));
vi.mock("@/services/notifications", () => ({ NotificationService: {} }));
vi.mock("@/services/system/logging-service", () => ({ LoggingService: { error: mocks.logError } }));

import { createProject, getDashboardOverview } from "@/app/dashboard/projects/actions";

const projectInput = {
  startupName: "Atlas AI",
  tagline: "A practical operating system for early-stage founders",
  description:
    "Atlas AI helps early-stage founders organize research, plans, and the work required to launch their startups.",
  industry: "AI" as const,
  country: "India",
  startupStage: "Idea" as const,
  website: "https://atlas.example.com",
};

describe("project creation action", () => {
  beforeEach(() => {
    mocks.activityCreate.mockReset();
    mocks.dashboardOverview.mockReset();
    mocks.ensureUser.mockReset();
    mocks.findNameConflict.mockReset();
    mocks.projectCreate.mockReset();
    mocks.logError.mockReset();
    mocks.revalidatePath.mockReset();
    mocks.requireAuth.mockReset();
    mocks.requireAuth.mockResolvedValue({
      id: "user-1",
      email: "founder@example.com",
      user_metadata: { full_name: "Ada Founder" },
    });
    mocks.ensureUser.mockResolvedValue(undefined);
  });

  it("persists a valid project for the authenticated owner and refreshes dashboard data", async () => {
    mocks.findNameConflict.mockResolvedValue(null);
    mocks.projectCreate.mockResolvedValue({
      id: "b53c0b6c-3560-4457-968c-94b1b3ec84f4",
      startupName: projectInput.startupName,
    });
    mocks.activityCreate.mockResolvedValue(undefined);

    await expect(createProject(projectInput)).resolves.toEqual({
      ok: true,
      message: "Project created.",
      projectId: "b53c0b6c-3560-4457-968c-94b1b3ec84f4",
    });

    expect(mocks.ensureUser).toHaveBeenCalledWith({
      id: "user-1",
      email: "founder@example.com",
      name: "Ada Founder",
      image: null,
    });
    expect(mocks.projectCreate).toHaveBeenCalledWith("user-1", projectInput);
    expect(mocks.activityCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        projectId: "b53c0b6c-3560-4457-968c-94b1b3ec84f4",
      })
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard/projects");
  });

  it("rejects a duplicate project name before creating another record", async () => {
    mocks.findNameConflict.mockResolvedValue({ id: "existing-project" });

    await expect(createProject(projectInput)).resolves.toMatchObject({
      ok: false,
      fieldErrors: { startupName: ["You already have a project with this startup name."] },
    });

    expect(mocks.projectCreate).not.toHaveBeenCalled();
  });

  it("loads dashboard project data through one authenticated overview query", async () => {
    mocks.dashboardOverview.mockResolvedValue({
      recentProjects: [
        {
          id: "b53c0b6c-3560-4457-968c-94b1b3ec84f4",
          userId: "user-1",
          startupName: "Atlas AI",
          slug: "atlas-ai",
          tagline: projectInput.tagline,
          description: projectInput.description,
          industry: "AI",
          country: "India",
          startupStage: "Idea",
          status: "Draft",
          logoUrl: null,
          website: null,
          isFavorite: false,
          isArchived: false,
          deletedAt: null,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
        },
      ],
      activeProjectCount: 1,
      favoriteProjectCount: 0,
      archivedProjectCount: 2,
    });

    await expect(getDashboardOverview()).resolves.toMatchObject({
      available: true,
      activeProjectCount: 1,
      favoriteProjectCount: 0,
      archivedProjectCount: 2,
      recentProjects: [
        { id: "b53c0b6c-3560-4457-968c-94b1b3ec84f4", updatedAt: "2026-01-02T00:00:00.000Z" },
      ],
    });

    expect(mocks.ensureUser).toHaveBeenCalledTimes(1);
    expect(mocks.dashboardOverview).toHaveBeenCalledWith("user-1");
  });

  it("keeps the dashboard route available when project storage is temporarily unavailable", async () => {
    mocks.dashboardOverview.mockRejectedValue(new Error("Connection refused"));

    await expect(getDashboardOverview()).resolves.toEqual({ available: false });

    expect(mocks.logError).toHaveBeenCalledWith(
      "error",
      "Dashboard project data is unavailable.",
      expect.objectContaining({ errorName: "Error" })
    );
  });
});
