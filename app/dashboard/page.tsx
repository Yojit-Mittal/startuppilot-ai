import Link from "next/link";
import { Archive, FolderKanban, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DashboardGrid,
  EmptyState,
  PageContainer,
  PageHeader,
  SectionCard,
  StatsCard,
} from "@/components/dashboard";
import { getDashboardOverview } from "@/app/dashboard/projects/actions";
import { formatProjectDate } from "@/lib/projects/utils";

export default async function DashboardPage() {
  const overview = await getDashboardOverview();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Workspace overview"
        title="Good morning, builder"
        description="A calm place to keep your startup work moving forward."
        breadcrumbs={[{ label: "Overview" }]}
        action={
          <Button asChild size="sm" className="gap-2">
            <Link href="/dashboard/projects/new">
              <Plus className="h-4 w-4" />
              New project
            </Link>
          </Button>
        }
      />

      <section className="relative mb-6 overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.14] via-card to-cyan-500/[0.07] p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
            Your workspace is ready
          </Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
            Turn the next big idea into a clear next step.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            This dashboard is your starting point for organizing projects, keeping momentum, and
            making thoughtful decisions as your venture takes shape.
          </p>
          <div className="mt-6">
            <Button asChild variant="outline">
              <Link href="/dashboard/projects">View projects</Link>
            </Button>
          </div>
        </div>
      </section>

      {overview.available ? (
        <>
          <DashboardGrid className="grid-cols-1 sm:grid-cols-3">
            <StatsCard
              label="Active projects"
              value={overview.activeProjectCount.toString()}
              detail={
                overview.activeProjectCount === 1
                  ? "Project in your workspace"
                  : "Projects in your workspace"
              }
              icon={FolderKanban}
              tone="primary"
            />
            <StatsCard
              label="Favorites"
              value={overview.favoriteProjectCount.toString()}
              detail={
                overview.favoriteProjectCount === 1
                  ? "Project pinned for quick access"
                  : "Projects pinned for quick access"
              }
              icon={Heart}
              tone="emerald"
            />
            <StatsCard
              label="Archived"
              value={overview.archivedProjectCount.toString()}
              detail={
                overview.archivedProjectCount === 1
                  ? "Project kept out of the active list"
                  : "Projects kept out of the active list"
              }
              icon={Archive}
              tone="amber"
            />
          </DashboardGrid>

          <DashboardGrid className="mt-6 grid-cols-1 xl:grid-cols-[1.25fr_0.75fr]">
            <SectionCard
              title="Recent projects"
              description="Projects you can open, update, or continue working on."
              action={
                <Button asChild variant="ghost" size="sm">
                  <Link href="/dashboard/projects">View all</Link>
                </Button>
              }
            >
              {overview.recentProjects.length ? (
                <div className="divide-y divide-border/70">
                  {overview.recentProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/dashboard/projects/${project.id}`}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 transition-colors hover:text-primary"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{project.startupName}</p>
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {project.tagline}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatProjectDate(project.updatedAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No projects yet"
                  description="Create your first startup project to begin organizing research and validation work."
                  icon={FolderKanban}
                  action={
                    <Button asChild size="sm">
                      <Link href="/dashboard/projects/new">Create project</Link>
                    </Button>
                  }
                />
              )}
            </SectionCard>
          </DashboardGrid>
        </>
      ) : (
        <SectionCard
          title="Workspace data is temporarily unavailable"
          description="We could not load your project data right now. Your account and navigation are still available; try again in a moment."
          className="mt-6"
        >
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/dashboard">Try again</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/projects">Open projects</Link>
            </Button>
          </div>
        </SectionCard>
      )}
    </PageContainer>
  );
}
