import { notFound } from "next/navigation";
import { PageContainer, PageHeader } from "@/components/dashboard";
import { ProjectForm } from "@/components/projects/project-form";
import { getProjectById } from "@/app/dashboard/projects/actions";

type EditProjectPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project || project.deletedAt) notFound();

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        eyebrow="Projects"
        title={`Edit ${project.startupName}`}
        description="Update the core project profile. Future AI analysis data is intentionally outside this screen."
        breadcrumbs={[
          { label: "Projects", href: "/dashboard/projects" },
          { label: project.startupName, href: `/dashboard/projects/${project.id}` },
          { label: "Edit" },
        ]}
      />
      <ProjectForm
        mode="edit"
        projectId={project.id}
        initialValues={{
          startupName: project.startupName,
          tagline: project.tagline,
          description: project.description,
          industry: project.industry,
          country: project.country,
          startupStage: project.startupStage,
          website: project.website ?? undefined,
        }}
      />
    </PageContainer>
  );
}
