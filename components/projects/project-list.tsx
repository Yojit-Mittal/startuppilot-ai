import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Archive, Clock3, FolderKanban, Heart, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardGrid, EmptyState } from "@/components/dashboard";
import { ProjectActions } from "@/components/projects/project-actions";
import { formatProjectDate, getProjectInitials, type SerializedProject } from "@/lib/projects/utils";
import { cn } from "@/lib/utils";

type ProjectListProps = {
  projects: SerializedProject[];
  view: "grid" | "list";
  emptyState: {
    title: string;
    description: string;
  };
};

export function ProjectList({ projects, view, emptyState }: ProjectListProps) {
  if (!projects.length) {
    return (
      <EmptyState
        title={emptyState.title}
        description={emptyState.description}
        icon={FolderKanban}
        action={
          <Button asChild size="sm">
            <Link href="/dashboard/projects/new">Create project</Link>
          </Button>
        }
      />
    );
  }

  if (view === "list") {
    return (
      <div className="overflow-hidden rounded-lg border border-border/70 bg-card/80">
        <div className="hidden grid-cols-[1.7fr_1fr_1fr_1fr_1fr_auto] gap-4 border-b border-border/70 px-4 py-3 text-xs font-medium text-muted-foreground lg:grid">
          <span>Project</span>
          <span>Industry</span>
          <span>Stage</span>
          <span>Status</span>
          <span>Updated</span>
          <span className="sr-only">Actions</span>
        </div>
        <div className="divide-y divide-border/70">
          {projects.map((project) => (
            <ProjectListRow key={project.id} project={project} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <DashboardGrid className="grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </DashboardGrid>
  );
}

function ProjectCard({ project }: { project: SerializedProject }) {
  const isDeleted = Boolean(project.deletedAt);

  return (
    <Card className={cn("group overflow-hidden border-border/70 bg-card/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md", isDeleted && "opacity-80")}>
      <div className="h-2 bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/dashboard/projects/${project.id}`} className="flex min-w-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ProjectLogo name={project.startupName} logoUrl={project.logoUrl} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-semibold">{project.startupName}</h2>
                {project.isFavorite && <Heart className="h-3.5 w-3.5 fill-current text-rose-500" aria-label="Favorite" />}
              </div>
              <p className="truncate text-xs text-muted-foreground">{project.tagline}</p>
            </div>
          </Link>
          <ProjectActions projectId={project.id} isFavorite={project.isFavorite} isArchived={project.isArchived} isDeleted={isDeleted} compact />
        </div>

        <p className="mt-5 line-clamp-3 min-h-[60px] text-sm leading-5 text-muted-foreground">{project.description}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Badge variant="outline">{project.industry}</Badge>
          <Badge variant="secondary">{project.startupStage}</Badge>
          <StatusBadge project={project} />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" />
            {formatProjectDate(project.updatedAt)}
          </span>
          <Button asChild variant="ghost" size="sm" className="gap-1 px-2">
            <Link href={`/dashboard/projects/${project.id}`}>
              Open
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectListRow({ project }: { project: SerializedProject }) {
  const isDeleted = Boolean(project.deletedAt);

  return (
    <div className="grid gap-3 px-4 py-4 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr_auto] lg:items-center">
      <Link href={`/dashboard/projects/${project.id}`} className="flex min-w-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ProjectLogo name={project.startupName} logoUrl={project.logoUrl} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold">{project.startupName}</h2>
            {project.isFavorite && <Heart className="h-3.5 w-3.5 fill-current text-rose-500" aria-label="Favorite" />}
          </div>
          <p className="truncate text-xs text-muted-foreground">{project.country}</p>
        </div>
      </Link>
      <span className="text-sm text-muted-foreground">{project.industry}</span>
      <span className="text-sm text-muted-foreground">{project.startupStage}</span>
      <StatusBadge project={project} />
      <span className="text-sm text-muted-foreground">{formatProjectDate(project.updatedAt)}</span>
      <ProjectActions projectId={project.id} isFavorite={project.isFavorite} isArchived={project.isArchived} isDeleted={isDeleted} compact />
    </div>
  );
}

function ProjectLogo({ name, logoUrl }: { name: string; logoUrl?: string | null }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-sm font-semibold text-primary">
      {logoUrl ? <Image src={logoUrl} alt="" width={40} height={40} unoptimized className="h-full w-full object-cover" /> : getProjectInitials(name)}
    </div>
  );
}

function StatusBadge({ project }: { project: SerializedProject }) {
  if (project.deletedAt) {
    return (
      <Badge variant="outline" className="gap-1 border-destructive/30 text-destructive">
        <RotateCcw className="h-3 w-3" />
        Deleted
      </Badge>
    );
  }

  if (project.isArchived) {
    return (
      <Badge variant="outline" className="gap-1">
        <Archive className="h-3 w-3" />
        Archived
      </Badge>
    );
  }

  return <Badge variant={project.status === "Active" ? "success" : project.status === "Completed" ? "secondary" : "outline"}>{project.status}</Badge>;
}
