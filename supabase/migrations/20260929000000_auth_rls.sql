-- Supabase Auth + RLS layer for the existing Prisma-managed StartupPilot schema.
-- Prisma still owns table creation in prisma/migrations. This migration adds
-- Supabase-aware access helpers and Row Level Security policies.

create or replace function public.app_is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."User"
    where id = auth.uid()
      and "isPlatformAdmin" = true
  );
$$;

create or replace function public.app_workspace_role_rank(role public."WorkspaceRole")
returns integer
language sql
immutable
strict
as $$
  select case role
    when 'OWNER' then 4
    when 'ADMIN' then 3
    when 'EDITOR' then 2
    when 'VIEWER' then 1
    else 0
  end;
$$;

create or replace function public.app_project_permission_rank(permission public."ProjectPermission")
returns integer
language sql
immutable
strict
as $$
  select case permission
    when 'ADMIN' then 3
    when 'WRITE' then 2
    when 'READ' then 1
    else 0
  end;
$$;

create or replace function public.app_can_access_workspace(
  target_workspace_id uuid,
  minimum_role public."WorkspaceRole" default 'VIEWER'::public."WorkspaceRole"
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.app_is_platform_admin()
    or exists (
      select 1
      from public."WorkspaceMember" wm
      where wm."workspaceId" = target_workspace_id
        and wm."userId" = auth.uid()
        and wm.status = 'ACTIVE'
        and public.app_workspace_role_rank(wm.role) >= public.app_workspace_role_rank(minimum_role)
    );
$$;

create or replace function public.app_can_access_project(
  target_project_id uuid,
  minimum_permission public."ProjectPermission" default 'READ'::public."ProjectPermission"
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.app_is_platform_admin()
    or exists (
      select 1
      from public."Project" p
      where p.id = target_project_id
        and p."userId" = auth.uid()
    )
    or exists (
      select 1
      from public."ProjectAccess" pa
      join public."WorkspaceMember" wm on wm."workspaceId" = pa."workspaceId"
      where pa."projectId" = target_project_id
        and wm."userId" = auth.uid()
        and wm.status = 'ACTIVE'
        and public.app_project_permission_rank(pa.permission) >= public.app_project_permission_rank(minimum_permission)
    );
$$;

create or replace function public.app_can_access_competitor_analysis(target_analysis_id uuid, minimum_permission public."ProjectPermission")
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."CompetitorAnalysis" analysis
    where analysis.id = target_analysis_id
      and public.app_can_access_project(analysis."projectId", minimum_permission)
  );
$$;

create or replace function public.app_can_access_strategic_analysis(target_analysis_id uuid, minimum_permission public."ProjectPermission")
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."StrategicAnalysis" analysis
    where analysis.id = target_analysis_id
      and public.app_can_access_project(analysis."projectId", minimum_permission)
  );
$$;

create or replace function public.app_can_access_market_opportunity_analysis(target_analysis_id uuid, minimum_permission public."ProjectPermission")
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."MarketOpportunityAnalysis" analysis
    where analysis.id = target_analysis_id
      and public.app_can_access_project(analysis."projectId", minimum_permission)
  );
$$;

create or replace function public.app_can_access_roadmap(target_roadmap_id uuid, minimum_permission public."ProjectPermission")
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."ExecutionRoadmap" roadmap
    where roadmap.id = target_roadmap_id
      and public.app_can_access_project(roadmap."projectId", minimum_permission)
  );
$$;

create or replace function public.app_can_access_roadmap_phase(target_phase_id uuid, minimum_permission public."ProjectPermission")
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."RoadmapPhase" phase
    where phase.id = target_phase_id
      and public.app_can_access_roadmap(phase."roadmapId", minimum_permission)
  );
$$;

create or replace function public.app_can_access_copilot_conversation(target_conversation_id uuid, minimum_permission public."ProjectPermission")
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."CopilotConversation" conversation
    where conversation.id = target_conversation_id
      and public.app_can_access_project(conversation."projectId", minimum_permission)
  );
$$;

alter table public."User" enable row level security;
alter table public."Project" enable row level security;
alter table public."StartupAnalysis" enable row level security;
alter table public."LeanCanvas" enable row level security;
alter table public."CustomerPersona" enable row level security;
alter table public."CompetitorAnalysis" enable row level security;
alter table public."Competitor" enable row level security;
alter table public."StrategicAnalysis" enable row level security;
alter table public."SWOTAnalysis" enable row level security;
alter table public."BusinessModelCanvas" enable row level security;
alter table public."PortersFiveForces" enable row level security;
alter table public."PESTELAnalysis" enable row level security;
alter table public."MarketOpportunityAnalysis" enable row level security;
alter table public."MarketOpportunity" enable row level security;
alter table public."GoToMarketStrategy" enable row level security;
alter table public."InvestorReadiness" enable row level security;
alter table public."ExecutionRoadmap" enable row level security;
alter table public."RoadmapPhase" enable row level security;
alter table public."RoadmapTask" enable row level security;
alter table public."GeneratedReport" enable row level security;
alter table public."HealthSnapshot" enable row level security;
alter table public."CopilotConversation" enable row level security;
alter table public."CopilotMessage" enable row level security;
alter table public."AnalyticsSnapshot" enable row level security;
alter table public."AnalyticsEvent" enable row level security;
alter table public."Notification" enable row level security;
alter table public."BackgroundJob" enable row level security;
alter table public."Organization" enable row level security;
alter table public."Workspace" enable row level security;
alter table public."WorkspaceMember" enable row level security;
alter table public."ProjectAccess" enable row level security;
alter table public."WorkspaceInvitation" enable row level security;
alter table public."ActivityLog" enable row level security;
alter table public."WorkspaceSubscription" enable row level security;
alter table public."UsageMetric" enable row level security;
alter table public."BillingEvent" enable row level security;

drop policy if exists "Users can read their own profile" on public."User";
create policy "Users can read their own profile" on public."User"
  for select to authenticated
  using (id = auth.uid() or public.app_is_platform_admin());

drop policy if exists "Users can insert their own profile" on public."User";
create policy "Users can insert their own profile" on public."User"
  for insert to authenticated
  with check (id = auth.uid() or public.app_is_platform_admin());

drop policy if exists "Users can update their own profile" on public."User";
create policy "Users can update their own profile" on public."User"
  for update to authenticated
  using (id = auth.uid() or public.app_is_platform_admin())
  with check (id = auth.uid() or public.app_is_platform_admin());

drop policy if exists "Project select by ownership or access" on public."Project";
create policy "Project select by ownership or access" on public."Project"
  for select to authenticated
  using (public.app_can_access_project(id, 'READ'));

drop policy if exists "Project insert by owner" on public."Project";
create policy "Project insert by owner" on public."Project"
  for insert to authenticated
  with check ("userId" = auth.uid() or public.app_is_platform_admin());

drop policy if exists "Project update by write access" on public."Project";
create policy "Project update by write access" on public."Project"
  for update to authenticated
  using (public.app_can_access_project(id, 'WRITE'))
  with check (public.app_can_access_project(id, 'WRITE'));

drop policy if exists "Project delete by admin access" on public."Project";
create policy "Project delete by admin access" on public."Project"
  for delete to authenticated
  using (public.app_can_access_project(id, 'ADMIN'));

drop policy if exists "Project child select by project access" on public."StartupAnalysis";
create policy "Project child select by project access" on public."StartupAnalysis" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."StartupAnalysis";
create policy "Project child insert by project write access" on public."StartupAnalysis" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."StartupAnalysis";
create policy "Project child update by project write access" on public."StartupAnalysis" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."StartupAnalysis";
create policy "Project child delete by project admin access" on public."StartupAnalysis" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Project child select by project access" on public."LeanCanvas";
create policy "Project child select by project access" on public."LeanCanvas" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."LeanCanvas";
create policy "Project child insert by project write access" on public."LeanCanvas" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."LeanCanvas";
create policy "Project child update by project write access" on public."LeanCanvas" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."LeanCanvas";
create policy "Project child delete by project admin access" on public."LeanCanvas" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Project child select by project access" on public."CustomerPersona";
create policy "Project child select by project access" on public."CustomerPersona" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."CustomerPersona";
create policy "Project child insert by project write access" on public."CustomerPersona" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."CustomerPersona";
create policy "Project child update by project write access" on public."CustomerPersona" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."CustomerPersona";
create policy "Project child delete by project admin access" on public."CustomerPersona" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Project child select by project access" on public."CompetitorAnalysis";
create policy "Project child select by project access" on public."CompetitorAnalysis" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."CompetitorAnalysis";
create policy "Project child insert by project write access" on public."CompetitorAnalysis" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."CompetitorAnalysis";
create policy "Project child update by project write access" on public."CompetitorAnalysis" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."CompetitorAnalysis";
create policy "Project child delete by project admin access" on public."CompetitorAnalysis" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Competitors select by analysis access" on public."Competitor";
create policy "Competitors select by analysis access" on public."Competitor" for select to authenticated using (public.app_can_access_competitor_analysis("analysisId", 'READ'));
drop policy if exists "Competitors insert by analysis write access" on public."Competitor";
create policy "Competitors insert by analysis write access" on public."Competitor" for insert to authenticated with check (public.app_can_access_competitor_analysis("analysisId", 'WRITE'));
drop policy if exists "Competitors update by analysis write access" on public."Competitor";
create policy "Competitors update by analysis write access" on public."Competitor" for update to authenticated using (public.app_can_access_competitor_analysis("analysisId", 'WRITE')) with check (public.app_can_access_competitor_analysis("analysisId", 'WRITE'));
drop policy if exists "Competitors delete by analysis admin access" on public."Competitor";
create policy "Competitors delete by analysis admin access" on public."Competitor" for delete to authenticated using (public.app_can_access_competitor_analysis("analysisId", 'ADMIN'));

drop policy if exists "Project child select by project access" on public."StrategicAnalysis";
create policy "Project child select by project access" on public."StrategicAnalysis" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."StrategicAnalysis";
create policy "Project child insert by project write access" on public."StrategicAnalysis" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."StrategicAnalysis";
create policy "Project child update by project write access" on public."StrategicAnalysis" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."StrategicAnalysis";
create policy "Project child delete by project admin access" on public."StrategicAnalysis" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Strategic detail select by analysis access" on public."SWOTAnalysis";
create policy "Strategic detail select by analysis access" on public."SWOTAnalysis" for select to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'READ'));
drop policy if exists "Strategic detail write by analysis write access" on public."SWOTAnalysis";
create policy "Strategic detail write by analysis write access" on public."SWOTAnalysis" for all to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE')) with check (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE'));

drop policy if exists "Strategic detail select by analysis access" on public."BusinessModelCanvas";
create policy "Strategic detail select by analysis access" on public."BusinessModelCanvas" for select to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'READ'));
drop policy if exists "Strategic detail write by analysis write access" on public."BusinessModelCanvas";
create policy "Strategic detail write by analysis write access" on public."BusinessModelCanvas" for all to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE')) with check (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE'));

drop policy if exists "Strategic detail select by analysis access" on public."PortersFiveForces";
create policy "Strategic detail select by analysis access" on public."PortersFiveForces" for select to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'READ'));
drop policy if exists "Strategic detail write by analysis write access" on public."PortersFiveForces";
create policy "Strategic detail write by analysis write access" on public."PortersFiveForces" for all to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE')) with check (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE'));

drop policy if exists "Strategic detail select by analysis access" on public."PESTELAnalysis";
create policy "Strategic detail select by analysis access" on public."PESTELAnalysis" for select to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'READ'));
drop policy if exists "Strategic detail write by analysis write access" on public."PESTELAnalysis";
create policy "Strategic detail write by analysis write access" on public."PESTELAnalysis" for all to authenticated using (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE')) with check (public.app_can_access_strategic_analysis("strategicAnalysisId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."MarketOpportunityAnalysis";
create policy "Project child select by project access" on public."MarketOpportunityAnalysis" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."MarketOpportunityAnalysis";
create policy "Project child insert by project write access" on public."MarketOpportunityAnalysis" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."MarketOpportunityAnalysis";
create policy "Project child update by project write access" on public."MarketOpportunityAnalysis" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."MarketOpportunityAnalysis";
create policy "Project child delete by project admin access" on public."MarketOpportunityAnalysis" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Market detail select by analysis access" on public."MarketOpportunity";
create policy "Market detail select by analysis access" on public."MarketOpportunity" for select to authenticated using (public.app_can_access_market_opportunity_analysis("analysisId", 'READ'));
drop policy if exists "Market detail write by analysis write access" on public."MarketOpportunity";
create policy "Market detail write by analysis write access" on public."MarketOpportunity" for all to authenticated using (public.app_can_access_market_opportunity_analysis("analysisId", 'WRITE')) with check (public.app_can_access_market_opportunity_analysis("analysisId", 'WRITE'));

drop policy if exists "Market detail select by analysis access" on public."GoToMarketStrategy";
create policy "Market detail select by analysis access" on public."GoToMarketStrategy" for select to authenticated using (public.app_can_access_market_opportunity_analysis("analysisId", 'READ'));
drop policy if exists "Market detail write by analysis write access" on public."GoToMarketStrategy";
create policy "Market detail write by analysis write access" on public."GoToMarketStrategy" for all to authenticated using (public.app_can_access_market_opportunity_analysis("analysisId", 'WRITE')) with check (public.app_can_access_market_opportunity_analysis("analysisId", 'WRITE'));

drop policy if exists "Market detail select by analysis access" on public."InvestorReadiness";
create policy "Market detail select by analysis access" on public."InvestorReadiness" for select to authenticated using (public.app_can_access_market_opportunity_analysis("analysisId", 'READ'));
drop policy if exists "Market detail write by analysis write access" on public."InvestorReadiness";
create policy "Market detail write by analysis write access" on public."InvestorReadiness" for all to authenticated using (public.app_can_access_market_opportunity_analysis("analysisId", 'WRITE')) with check (public.app_can_access_market_opportunity_analysis("analysisId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."ExecutionRoadmap";
create policy "Project child select by project access" on public."ExecutionRoadmap" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child insert by project write access" on public."ExecutionRoadmap";
create policy "Project child insert by project write access" on public."ExecutionRoadmap" for insert to authenticated with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child update by project write access" on public."ExecutionRoadmap";
create policy "Project child update by project write access" on public."ExecutionRoadmap" for update to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));
drop policy if exists "Project child delete by project admin access" on public."ExecutionRoadmap";
create policy "Project child delete by project admin access" on public."ExecutionRoadmap" for delete to authenticated using (public.app_can_access_project("projectId", 'ADMIN'));

drop policy if exists "Roadmap phases select by roadmap access" on public."RoadmapPhase";
create policy "Roadmap phases select by roadmap access" on public."RoadmapPhase" for select to authenticated using (public.app_can_access_roadmap("roadmapId", 'READ'));
drop policy if exists "Roadmap phases write by roadmap write access" on public."RoadmapPhase";
create policy "Roadmap phases write by roadmap write access" on public."RoadmapPhase" for all to authenticated using (public.app_can_access_roadmap("roadmapId", 'WRITE')) with check (public.app_can_access_roadmap("roadmapId", 'WRITE'));

drop policy if exists "Roadmap tasks select by phase access" on public."RoadmapTask";
create policy "Roadmap tasks select by phase access" on public."RoadmapTask" for select to authenticated using (public.app_can_access_roadmap_phase("phaseId", 'READ'));
drop policy if exists "Roadmap tasks write by phase write access" on public."RoadmapTask";
create policy "Roadmap tasks write by phase write access" on public."RoadmapTask" for all to authenticated using (public.app_can_access_roadmap_phase("phaseId", 'WRITE')) with check (public.app_can_access_roadmap_phase("phaseId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."GeneratedReport";
create policy "Project child select by project access" on public."GeneratedReport" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child write by project write access" on public."GeneratedReport";
create policy "Project child write by project write access" on public."GeneratedReport" for all to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."HealthSnapshot";
create policy "Project child select by project access" on public."HealthSnapshot" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child write by project write access" on public."HealthSnapshot";
create policy "Project child write by project write access" on public."HealthSnapshot" for all to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."CopilotConversation";
create policy "Project child select by project access" on public."CopilotConversation" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child write by project write access" on public."CopilotConversation";
create policy "Project child write by project write access" on public."CopilotConversation" for all to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));

drop policy if exists "Copilot messages select by conversation access" on public."CopilotMessage";
create policy "Copilot messages select by conversation access" on public."CopilotMessage" for select to authenticated using (public.app_can_access_copilot_conversation("conversationId", 'READ'));
drop policy if exists "Copilot messages write by conversation write access" on public."CopilotMessage";
create policy "Copilot messages write by conversation write access" on public."CopilotMessage" for all to authenticated using (public.app_can_access_copilot_conversation("conversationId", 'WRITE')) with check (public.app_can_access_copilot_conversation("conversationId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."AnalyticsSnapshot";
create policy "Project child select by project access" on public."AnalyticsSnapshot" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child write by project write access" on public."AnalyticsSnapshot";
create policy "Project child write by project write access" on public."AnalyticsSnapshot" for all to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));

drop policy if exists "Project child select by project access" on public."AnalyticsEvent";
create policy "Project child select by project access" on public."AnalyticsEvent" for select to authenticated using (public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Project child write by project write access" on public."AnalyticsEvent";
create policy "Project child write by project write access" on public."AnalyticsEvent" for all to authenticated using (public.app_can_access_project("projectId", 'WRITE')) with check (public.app_can_access_project("projectId", 'WRITE'));

drop policy if exists "Notifications are private to the owner" on public."Notification";
create policy "Notifications are private to the owner" on public."Notification"
  for all to authenticated
  using ("userId" = auth.uid() or public.app_is_platform_admin())
  with check ("userId" = auth.uid() or public.app_is_platform_admin());

drop policy if exists "Background jobs are private to owner and project members" on public."BackgroundJob";
create policy "Background jobs are private to owner and project members" on public."BackgroundJob"
  for select to authenticated
  using ("userId" = auth.uid() or public.app_can_access_project("projectId", 'READ'));
drop policy if exists "Background jobs write by owner and project writers" on public."BackgroundJob";
create policy "Background jobs write by owner and project writers" on public."BackgroundJob"
  for all to authenticated
  using ("userId" = auth.uid() and public.app_can_access_project("projectId", 'WRITE'))
  with check ("userId" = auth.uid() and public.app_can_access_project("projectId", 'WRITE'));

drop policy if exists "Organizations visible to owner and workspace members" on public."Organization";
create policy "Organizations visible to owner and workspace members" on public."Organization"
  for select to authenticated
  using (
    "ownerId" = auth.uid()
    or public.app_is_platform_admin()
    or exists (
      select 1 from public."Workspace" workspace
      where workspace."organizationId" = id
        and public.app_can_access_workspace(workspace.id, 'VIEWER')
    )
  );
drop policy if exists "Organizations writable by owner" on public."Organization";
create policy "Organizations writable by owner" on public."Organization"
  for all to authenticated
  using ("ownerId" = auth.uid() or public.app_is_platform_admin())
  with check ("ownerId" = auth.uid() or public.app_is_platform_admin());

drop policy if exists "Workspaces visible to active members" on public."Workspace";
create policy "Workspaces visible to active members" on public."Workspace"
  for select to authenticated
  using (public.app_can_access_workspace(id, 'VIEWER'));
drop policy if exists "Workspaces insert by organization owner" on public."Workspace";
create policy "Workspaces insert by organization owner" on public."Workspace"
  for insert to authenticated
  with check (
    public.app_is_platform_admin()
    or exists (
      select 1 from public."Organization" organization
      where organization.id = "organizationId"
        and organization."ownerId" = auth.uid()
    )
  );
drop policy if exists "Workspaces writable by admins" on public."Workspace";
create policy "Workspaces writable by admins" on public."Workspace"
  for update to authenticated
  using (public.app_can_access_workspace(id, 'ADMIN'))
  with check (public.app_can_access_workspace(id, 'ADMIN'));
drop policy if exists "Workspaces deletable by owners" on public."Workspace";
create policy "Workspaces deletable by owners" on public."Workspace"
  for delete to authenticated
  using (public.app_can_access_workspace(id, 'OWNER'));

drop policy if exists "Workspace members visible to workspace members" on public."WorkspaceMember";
create policy "Workspace members visible to workspace members" on public."WorkspaceMember"
  for select to authenticated
  using (public.app_can_access_workspace("workspaceId", 'VIEWER'));
drop policy if exists "Workspace members managed by workspace admins" on public."WorkspaceMember";
create policy "Workspace members managed by workspace admins" on public."WorkspaceMember"
  for all to authenticated
  using (public.app_can_access_workspace("workspaceId", 'ADMIN'))
  with check (public.app_can_access_workspace("workspaceId", 'ADMIN'));

drop policy if exists "Project access visible to project and workspace members" on public."ProjectAccess";
create policy "Project access visible to project and workspace members" on public."ProjectAccess"
  for select to authenticated
  using (public.app_can_access_project("projectId", 'READ') or public.app_can_access_workspace("workspaceId", 'VIEWER'));
drop policy if exists "Project access managed by project and workspace admins" on public."ProjectAccess";
create policy "Project access managed by project and workspace admins" on public."ProjectAccess"
  for all to authenticated
  using (public.app_can_access_project("projectId", 'ADMIN') and public.app_can_access_workspace("workspaceId", 'ADMIN'))
  with check (public.app_can_access_project("projectId", 'ADMIN') and public.app_can_access_workspace("workspaceId", 'ADMIN'));

drop policy if exists "Workspace invitations visible to invited users and admins" on public."WorkspaceInvitation";
create policy "Workspace invitations visible to invited users and admins" on public."WorkspaceInvitation"
  for select to authenticated
  using (
    "invitedById" = auth.uid()
    or "userId" = auth.uid()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or public.app_can_access_workspace("workspaceId", 'ADMIN')
  );
drop policy if exists "Workspace invitations managed by workspace admins" on public."WorkspaceInvitation";
create policy "Workspace invitations managed by workspace admins" on public."WorkspaceInvitation"
  for all to authenticated
  using (public.app_can_access_workspace("workspaceId", 'ADMIN') or "invitedById" = auth.uid())
  with check (public.app_can_access_workspace("workspaceId", 'ADMIN') and "invitedById" = auth.uid());

drop policy if exists "Activity logs visible by related access" on public."ActivityLog";
create policy "Activity logs visible by related access" on public."ActivityLog"
  for select to authenticated
  using (
    public.app_is_platform_admin()
    or "userId" = auth.uid()
    or ("workspaceId" is not null and public.app_can_access_workspace("workspaceId", 'VIEWER'))
    or ("projectId" is not null and public.app_can_access_project("projectId", 'READ'))
  );
drop policy if exists "Activity logs insert by actor" on public."ActivityLog";
create policy "Activity logs insert by actor" on public."ActivityLog"
  for insert to authenticated
  with check (
    public.app_is_platform_admin()
    or "userId" = auth.uid()
    or ("workspaceId" is not null and public.app_can_access_workspace("workspaceId", 'VIEWER'))
    or ("projectId" is not null and public.app_can_access_project("projectId", 'READ'))
  );

drop policy if exists "Workspace subscriptions visible to workspace members" on public."WorkspaceSubscription";
create policy "Workspace subscriptions visible to workspace members" on public."WorkspaceSubscription"
  for select to authenticated
  using (public.app_can_access_workspace("workspaceId", 'VIEWER'));
drop policy if exists "Workspace subscriptions managed by workspace owners" on public."WorkspaceSubscription";
create policy "Workspace subscriptions managed by workspace owners" on public."WorkspaceSubscription"
  for all to authenticated
  using (public.app_can_access_workspace("workspaceId", 'OWNER'))
  with check (public.app_can_access_workspace("workspaceId", 'OWNER'));

drop policy if exists "Usage metrics visible to workspace members" on public."UsageMetric";
create policy "Usage metrics visible to workspace members" on public."UsageMetric"
  for select to authenticated
  using (public.app_can_access_workspace("workspaceId", 'VIEWER'));
drop policy if exists "Usage metrics managed by workspace admins" on public."UsageMetric";
create policy "Usage metrics managed by workspace admins" on public."UsageMetric"
  for all to authenticated
  using (public.app_can_access_workspace("workspaceId", 'ADMIN'))
  with check (public.app_can_access_workspace("workspaceId", 'ADMIN'));

drop policy if exists "Billing events visible to workspace admins" on public."BillingEvent";
create policy "Billing events visible to workspace admins" on public."BillingEvent"
  for select to authenticated
  using (public.app_can_access_workspace("workspaceId", 'ADMIN'));
drop policy if exists "Billing events insert by workspace admins" on public."BillingEvent";
create policy "Billing events insert by workspace admins" on public."BillingEvent"
  for insert to authenticated
  with check (public.app_can_access_workspace("workspaceId", 'ADMIN'));
