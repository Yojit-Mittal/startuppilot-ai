import { Building2 } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { OrganizationSelector } from '@/components/workspace';
import { getOrganizations } from '@/app/dashboard/workspaces/actions';

export default async function OrganizationsPage() {
  const organizations = await getOrganizations();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Collaboration"
        title="Organizations"
        description="Manage the organizations that own your shared StartupPilot workspaces."
        breadcrumbs={[{ label: 'Organizations' }]}
        action={<div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground"><Building2 className="h-4 w-4" />{organizations.length} organizations</div>}
      />
      <OrganizationSelector organizations={organizations} />
    </PageContainer>
  );
}
