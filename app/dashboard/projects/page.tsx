import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer, PageHeader, SectionCard } from "@/components/dashboard";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectList } from "@/components/projects/project-list";
import { ProjectPagination } from "@/components/projects/project-pagination";
import { getProjects } from "@/app/dashboard/projects/actions";
import { projectListQuerySchema } from "@/lib/projects/validation";

type ProjectsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const rawSearchParams = (await searchParams) ?? {};
  const query = projectListQuerySchema.parse(rawSearchParams);
  const result = await getProjects(query);
  const emptyState = getEmptyState(query);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Create, organize, archive, and recover startup projects from one focused workspace."
        breadcrumbs={[{ label: "Projects" }]}
        action={
          <Button asChild size="sm" className="gap-2">
            <Link href="/dashboard/projects/new">
              <Plus className="h-4 w-4" />
              Create project
            </Link>
          </Button>
        }
      />

      <SectionCard className="mb-6">
        <ProjectFilters query={query} />
      </SectionCard>

      <ProjectList projects={result.projects} view={query.view ?? "grid"} emptyState={emptyState} />

      <div className="mt-6">
        <ProjectPagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} searchParams={rawSearchParams} />
      </div>
    </PageContainer>
  );
}

function getEmptyState(query: ReturnType<typeof projectListQuerySchema.parse>) {
  if (query.search) {
    return {
      title: "No search results",
      description: "Try a different startup name, industry, or country.",
    };
  }

  if (query.favorite) {
    return {
      title: "No favorites yet",
      description: "Favorite important projects to keep them easy to find.",
    };
  }

  if (query.visibility === "archived") {
    return {
      title: "No archived projects",
      description: "Archived projects will appear here when you move them out of the active workspace.",
    };
  }

  if (query.visibility === "deleted") {
    return {
      title: "No deleted projects",
      description: "Soft deleted projects will appear here so they can be restored.",
    };
  }

  return {
    title: "No projects yet",
    description: "Create your first startup project to begin organizing research and validation work.",
  };
}
