'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Building2, Check, MailPlus, Search, ShieldCheck, Trash2, UserMinus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  acceptInvitation,
  cancelInvitation,
  changeRole,
  createWorkspace,
  declineInvitation,
  deleteWorkspace,
  getOrganizations,
  getWorkspace,
  getWorkspaces,
  inviteMember,
  removeMember,
  removeProjectAccess,
  resendInvitation,
  shareProject,
  updateWorkspace,
} from '@/app/dashboard/workspaces/actions';

type WorkspaceList = Awaited<ReturnType<typeof getWorkspaces>>;
type WorkspaceDetail = NonNullable<Awaited<ReturnType<typeof getWorkspace>>>;
type MemberItem = WorkspaceDetail['members'][number];
type InvitationItem = WorkspaceDetail['invitations'][number];
type AccessItem = WorkspaceDetail['projectAccess'][number];
type OrganizationList = Awaited<ReturnType<typeof getOrganizations>>;

const roles = ['ADMIN', 'EDITOR', 'VIEWER'] as const;
const permissions = ['READ', 'WRITE', 'ADMIN'] as const;

export function WorkspaceSwitcher({ initialWorkspaces }: { initialWorkspaces: WorkspaceList }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['workspaces', search],
    queryFn: () => getWorkspaces({ search: search || undefined }),
    initialData: initialWorkspaces,
  });

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Workspaces</CardTitle>
        <CreateWorkspaceDialog onCreated={() => query.refetch()} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workspaces" aria-label="Search workspaces" className="pl-9" />
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {query.data.map((workspace) => (
            <button
              key={workspace.id}
              type="button"
              onClick={() => router.push(`/dashboard/workspaces/${workspace.id}/settings`)}
              className="rounded-lg border border-border/70 bg-background/60 p-4 text-left transition-colors hover:border-primary/30 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="font-medium">{workspace.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{workspace.organization.name}</p>
              <p className="mt-3 text-xs text-muted-foreground">{workspace.members.length} members · {workspace.projectAccess.length} shared projects</p>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function OrganizationSelector({ organizations }: { organizations: OrganizationList }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Building2 className="h-4 w-4 text-primary" />Organizations</CardTitle></CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {organizations.map((organization) => (
          <div key={organization.id} className="rounded-lg border border-border/70 bg-background/60 p-4">
            <p className="font-medium">{organization.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{organization.workspaces.length} workspaces</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function WorkspaceSettings({ workspace }: { workspace: WorkspaceDetail }) {
  const router = useRouter();
  const [name, setName] = useState(workspace.name);
  const [description, setDescription] = useState(workspace.description ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: () => updateWorkspace({ workspaceId: workspace.id, name, description }),
    onSuccess: (result) => {
      setMessage(result.success ? 'Workspace saved.' : result.error);
      if (result.success) router.refresh();
    },
  });
  const remove = useMutation({
    mutationFn: () => deleteWorkspace(workspace.id),
    onSuccess: (result) => {
      if (result.success) router.push('/dashboard/workspaces');
      else setMessage(result.error);
    },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card className="border-border/70 bg-card/80 shadow-sm">
        <CardHeader><CardTitle className="text-base">Workspace Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input value={name} onChange={(event) => setName(event.target.value)} aria-label="Workspace name" />
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} aria-label="Workspace description" className="min-h-28" />
          {message && <p role="alert" className="text-sm text-muted-foreground">{message}</p>}
          <div className="flex gap-2">
            <Button disabled={save.isPending} onClick={() => save.mutate()}>Save changes</Button>
            <Button variant="outline" asChild><Link href={`/dashboard/workspaces/${workspace.id}/members`}>Members</Link></Button>
          </div>
        </CardContent>
      </Card>
      <Card className="border-destructive/30 bg-card/80 shadow-sm">
        <CardHeader><CardTitle className="text-base text-destructive">Danger Zone</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Deleting a workspace removes memberships, invitations, and project sharing links.</p>
          <Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate()} className="gap-2"><Trash2 className="h-4 w-4" />Delete workspace</Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function MemberTable({ workspace }: { workspace: WorkspaceDetail }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const members = workspace.members.filter((member) => {
    const text = `${member.user?.email ?? ''} ${member.user?.name ?? ''} ${member.role}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search members" aria-label="Search members" className="pl-9" />
        </div>
        <InviteDialog workspaceId={workspace.id} onChanged={() => router.refresh()} />
      </div>
      <Card className="border-border/70 bg-card/80 shadow-sm">
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-border/70 bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="px-4 py-3">Member</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {members.map((member) => <MemberRow key={member.id} member={member} onChanged={() => router.refresh()} />)}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function MemberRow({ member, onChanged }: { member: MemberItem; onChanged: () => void }) {
  const remove = useMutation({ mutationFn: () => removeMember(member.id), onSuccess: onChanged });
  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="px-4 py-3"><MemberCard member={member} /></td>
      <td className="px-4 py-3"><RoleEditor member={member} onChanged={onChanged} /></td>
      <td className="px-4 py-3"><Badge variant="outline">{member.status}</Badge></td>
      <td className="px-4 py-3 text-muted-foreground">{member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : 'Pending'}</td>
      <td className="px-4 py-3 text-right">
        <Button variant="ghost" size="sm" disabled={member.role === 'OWNER' || remove.isPending} onClick={() => remove.mutate()} aria-label={`Remove ${member.user?.email ?? 'member'}`}>
          <UserMinus className="h-4 w-4" />
        </Button>
      </td>
    </tr>
  );
}

export function MemberCard({ member }: { member: MemberItem }) {
  return (
    <div>
      <p className="font-medium">{member.user?.name ?? member.user?.email ?? 'Team member'}</p>
      <p className="text-xs text-muted-foreground">{member.user?.email}</p>
    </div>
  );
}

export function InviteDialog({ workspaceId, onChanged }: { workspaceId: string; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<(typeof roles)[number]>('EDITOR');
  const [message, setMessage] = useState<string | null>(null);
  const invite = useMutation({
    mutationFn: () => inviteMember({ workspaceId, email, role }),
    onSuccess: (result) => {
      if (result.success) {
        setOpen(false);
        setEmail('');
        onChanged();
      } else {
        setMessage(result.error);
      }
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="gap-2"><MailPlus className="h-4 w-4" />Invite</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Invite Member</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="teammate@example.com" aria-label="Invite email" />
          <Select value={role} onValueChange={(value) => setRole(value as typeof role)}>
            <SelectTrigger aria-label="Select member role"><SelectValue /></SelectTrigger>
            <SelectContent>{roles.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
          <Button disabled={invite.isPending} onClick={() => invite.mutate()}>Send invitation</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function RoleEditor({ member, onChanged }: { member: MemberItem; onChanged: () => void }) {
  const role = useMutation({
    mutationFn: (nextRole: (typeof roles)[number]) => changeRole({ memberId: member.id, role: nextRole }),
    onSuccess: onChanged,
  });
  if (member.role === 'OWNER') return <RoleBadge role={member.role} />;
  return (
    <Select value={member.role} onValueChange={(value) => role.mutate(value as (typeof roles)[number])} disabled={role.isPending}>
      <SelectTrigger aria-label={`Change role for ${member.user?.email ?? 'member'}`} className="h-8 w-32"><SelectValue /></SelectTrigger>
      <SelectContent>{roles.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const variant = role === 'OWNER' || role === 'ADMIN' ? 'success' : role === 'EDITOR' ? 'secondary' : 'outline';
  return <Badge variant={variant}>{role}</Badge>;
}

export function PermissionMatrix({ workspace }: { workspace: WorkspaceDetail }) {
  const router = useRouter();
  const [projectId, setProjectId] = useState('');
  const [permission, setPermission] = useState<(typeof permissions)[number]>('READ');
  const [message, setMessage] = useState<string | null>(null);
  const share = useMutation({
    mutationFn: () => shareProject({ workspaceId: workspace.id, projectId, permission }),
    onSuccess: (result) => {
      setMessage(result.success ? 'Project access saved.' : result.error);
      if (result.success) router.refresh();
    },
  });

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-4 w-4 text-primary" />Permission Matrix</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_160px_auto]">
          <Input value={projectId} onChange={(event) => setProjectId(event.target.value)} placeholder="Project ID" aria-label="Project ID to share" />
          <Select value={permission} onValueChange={(value) => setPermission(value as typeof permission)}>
            <SelectTrigger aria-label="Project permission"><SelectValue /></SelectTrigger>
            <SelectContent>{permissions.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
          <Button disabled={share.isPending || !projectId} onClick={() => share.mutate()}>Share project</Button>
        </div>
        {message && <p role="alert" className="text-sm text-muted-foreground">{message}</p>}
        <div className="grid gap-3">
          {workspace.projectAccess.map((access) => <ProjectAccessCard key={access.id} access={access} onChanged={() => router.refresh()} />)}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectAccessCard({ access, onChanged }: { access: AccessItem; onChanged: () => void }) {
  const remove = useMutation({ mutationFn: () => removeProjectAccess({ accessId: access.id }), onSuccess: onChanged });
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border/70 p-3">
      <div>
        <p className="text-sm font-medium">{access.project?.startupName ?? access.projectId}</p>
        <p className="text-xs text-muted-foreground">{access.project?.tagline ?? 'Shared project'}</p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline">{access.permission}</Badge>
        <Button size="sm" variant="ghost" disabled={remove.isPending} onClick={() => remove.mutate()} aria-label="Remove project access"><Trash2 className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

export function InvitationPanel({ invitations }: { invitations: InvitationItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const filtered = invitations.filter((invitation) => invitation.email.toLowerCase().includes(search.toLowerCase()));
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Invitations</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search invitations" aria-label="Search invitations" />
        {filtered.map((invitation) => <InvitationCard key={invitation.id} invitation={invitation} mode="manage" onChanged={() => router.refresh()} />)}
      </CardContent>
    </Card>
  );
}

export function InvitationCard({ invitation, mode, onChanged }: { invitation: InvitationItem; mode: 'manage' | 'inbox'; onChanged?: () => void }) {
  const router = useRouter();
  const refresh = onChanged ?? (() => router.refresh());
  const accept = useMutation({ mutationFn: () => acceptInvitation({ invitationId: invitation.id }), onSuccess: refresh });
  const decline = useMutation({ mutationFn: () => declineInvitation({ invitationId: invitation.id }), onSuccess: refresh });
  const resend = useMutation({ mutationFn: () => resendInvitation({ invitationId: invitation.id }), onSuccess: refresh });
  const cancel = useMutation({ mutationFn: () => cancelInvitation({ invitationId: invitation.id }), onSuccess: refresh });
  return (
    <div className="rounded-lg border border-border/70 bg-background/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">{invitation.email}</p>
          <p className="text-sm text-muted-foreground">{invitation.role} · expires {new Date(invitation.expiresAt).toLocaleDateString()}</p>
        </div>
        <Badge variant={invitation.status === 'PENDING' ? 'warning' : invitation.status === 'ACCEPTED' ? 'success' : 'outline'}>{invitation.status}</Badge>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {mode === 'inbox' && invitation.status === 'PENDING' && <Button size="sm" disabled={accept.isPending} onClick={() => accept.mutate()} className="gap-2"><Check className="h-4 w-4" />Accept</Button>}
        {mode === 'inbox' && invitation.status === 'PENDING' && <Button size="sm" variant="outline" disabled={decline.isPending} onClick={() => decline.mutate()}>Decline</Button>}
        {mode === 'manage' && invitation.status === 'PENDING' && <Button size="sm" variant="outline" disabled={resend.isPending} onClick={() => resend.mutate()}>Resend</Button>}
        {mode === 'manage' && invitation.status === 'PENDING' && <Button size="sm" variant="ghost" disabled={cancel.isPending} onClick={() => cancel.mutate()}>Cancel</Button>}
      </div>
    </div>
  );
}

function CreateWorkspaceDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const create = useMutation({
    mutationFn: () => createWorkspace({ name, organizationName: organizationName || undefined, description }),
    onSuccess: (result) => {
      if (result.success) {
        setOpen(false);
        setName('');
        setDescription('');
        onCreated();
      } else setMessage(result.error);
    },
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm">Create Workspace</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create Workspace</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Workspace name" aria-label="Workspace name" />
          <Input value={organizationName} onChange={(event) => setOrganizationName(event.target.value)} placeholder="Organization name" aria-label="Organization name" />
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description" aria-label="Workspace description" />
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
          <Button disabled={create.isPending || !name} onClick={() => create.mutate()}>Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
