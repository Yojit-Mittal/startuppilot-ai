# API Overview

StartupPilot AI uses Next.js App Router route handlers and server actions rather than a separate public REST API.

## Public Routes

- `GET /health` returns system health, dependency checks, version, and build metadata.
- `GET /ready` returns readiness status for deployment and traffic routing.
- `GET /status` returns health and performance metrics.
- `GET /auth/callback` completes Supabase auth code exchange.

## Protected Routes and Actions

Dashboard pages use server actions colocated with their route segments:

- Project actions under `app/dashboard/projects/actions.ts`.
- Feature actions under `app/dashboard/projects/[id]/*/actions.ts`.
- Workspace actions under `app/dashboard/workspaces/actions.ts`.
- Job actions under `app/dashboard/jobs/actions.ts`.
- Notification actions under `app/dashboard/notifications/actions.ts`.
- Admin actions under `app/admin/actions.ts`.

## Background Jobs

- `POST /api/jobs/process` processes queued work and requires `JOB_WORKER_SECRET`.

## Error Handling

Route handlers return JSON errors where applicable. Pages use application error boundaries, global error handling, unauthorized, forbidden, offline, and not-found screens.

## Contract Ownership

Input schemas live in `lib/**/validation.ts`. Domain behavior lives in `services/**`. Database reads and writes live in `repositories/**`.
