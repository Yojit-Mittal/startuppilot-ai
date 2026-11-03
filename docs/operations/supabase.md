# Supabase Integration

StartupPilot uses Next.js App Router with Supabase Auth and Prisma-backed PostgreSQL persistence. The UI stays on the existing flow:

```text
component -> server action / service -> repository -> Prisma -> Supabase Postgres
```

Browser components should use `lib/supabase/client.ts` only for Supabase Auth browser operations. Server actions and route handlers should use `lib/supabase/server.ts` for session-aware auth operations.

## Environment

Required Supabase variables:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase browser/server auth key. |

`NEXT_PUBLIC_SUPABASE_ANON_KEY` is supported only as a legacy fallback for existing deployments.

Server-side Prisma database access also requires `DATABASE_URL` and `DIRECT_URL` from the Supabase Postgres connection settings. Do not use a Supabase service-role key in frontend code.

## Current Data Mapping

| Existing area | Current persistence | Supabase table mapping |
| --- | --- | --- |
| Auth login, signup, email verification, and password reset | Supabase Auth via centralized clients | `auth.users`; mirrored into public `"User"` after signup/login/callback. |
| User profile shell | Supabase Auth metadata plus public user row | `"User"`. |
| Projects | Server actions and `ProjectRepository` | `"Project"`. |
| Startup analysis | Repository/service generated records | `"StartupAnalysis"`. |
| Lean canvas | Repository/service generated or edited records | `"LeanCanvas"`. |
| Customer personas | Repository/service generated or edited records | `"CustomerPersona"`. |
| Competitors | Repository/service generated or edited records | `"CompetitorAnalysis"`, `"Competitor"`. |
| Strategic analysis | Repository/service generated or edited records | `"StrategicAnalysis"`, `"SWOTAnalysis"`, `"BusinessModelCanvas"`, `"PortersFiveForces"`, `"PESTELAnalysis"`. |
| Market opportunity | Repository/service generated or edited records | `"MarketOpportunityAnalysis"`, `"MarketOpportunity"`, `"GoToMarketStrategy"`, `"InvestorReadiness"`. |
| Roadmap | Repository/service generated or edited records | `"ExecutionRoadmap"`, `"RoadmapPhase"`, `"RoadmapTask"`. |
| Reports | Repository/service generated records | `"GeneratedReport"`. |
| Health and analytics | Repository/service snapshots and events | `"HealthSnapshot"`, `"AnalyticsSnapshot"`, `"AnalyticsEvent"`. |
| Copilot conversations | Repository/service records | `"CopilotConversation"`, `"CopilotMessage"`. |
| Notifications and jobs | Repository/service records | `"Notification"`, `"BackgroundJob"`. |
| Workspaces and RBAC | Repository/service records | `"Organization"`, `"Workspace"`, `"WorkspaceMember"`, `"ProjectAccess"`, `"WorkspaceInvitation"`, `"ActivityLog"`. |
| Dashboard overview copy | Hardcoded onboarding arrays | No table yet; keep as static onboarding content until product requirements call for dynamic activity. |
| Theme/sidebar UI preferences | React state and existing hooks | No Supabase table required yet. |

## Schema And RLS

Prisma remains the source of truth for table definitions in `prisma/schema.prisma` and `prisma/migrations`.

Supabase-specific RLS lives in `supabase/migrations/20260929000000_auth_rls.sql`. It enables RLS and creates policies for user-specific tables so authenticated users can read and mutate only records they own or can reach through workspace/project permissions.

Policy helpers:

| Helper | Purpose |
| --- | --- |
| `app_is_platform_admin()` | Checks public `"User"."isPlatformAdmin"`. |
| `app_can_access_workspace(workspace_id, minimum_role)` | Checks active workspace membership and role rank. |
| `app_can_access_project(project_id, minimum_permission)` | Checks project ownership or shared workspace project access. |
| Analysis/roadmap/copilot helpers | Resolve nested records back to project access. |

Legacy `SubscriptionPlan`, `WorkspaceSubscription`, `UsageMetric`, and `BillingEvent` tables may still exist in production databases from earlier applied migrations. They are no longer represented in the Prisma schema or used by the application; retain them until a separately approved data-retention migration can safely remove them.

## Supabase Dashboard Steps

1. Add the site URL and local URL to Auth redirect URLs:
   - `http://localhost:3000/auth/callback`
   - your deployed URL plus `/auth/callback`
2. Copy the Supabase Project URL into `NEXT_PUBLIC_SUPABASE_URL`.
3. Copy the Supabase publishable key into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Copy the pooled database URL into `DATABASE_URL`.
5. Copy the direct database URL into `DIRECT_URL`.
6. Apply Prisma migrations with `pnpm db:deploy` or `pnpm db:migrate`.
7. Apply the Supabase RLS migration with the Supabase CLI or SQL editor.
