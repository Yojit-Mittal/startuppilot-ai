import { PageContainer, PageHeader } from "@/components/dashboard";
import { ProjectForm } from "@/components/projects/project-form";

export default function NewProjectPage() {
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        eyebrow="Projects"
        title="Create project"
        description="Capture the core details for a startup idea before future analysis tools are added."
        breadcrumbs={[
          { label: "Projects", href: "/dashboard/projects" },
          { label: "Create" },
        ]}
      />
      <ProjectForm mode="create" />
    </PageContainer>
  );
}
