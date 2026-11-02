# Architecture

## Application Layers

- `app/` defines routes, route handlers, layouts, loading states, error boundaries, and server actions.
- `components/` contains reusable UI primitives and feature-specific panels.
- `services/` contains application logic for AI workflows, analytics, jobs, workspace collaboration, monitoring, and production hardening.
- `repositories/` isolates Prisma persistence queries from service orchestration.
- `lib/` holds validation schemas, utility functions, Supabase clients, auth helpers, and Prisma lifecycle management.
- `prisma/` owns database schema, migrations, and seed data.

## Authentication Flow

Supabase Auth is configured through `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, with `NEXT_PUBLIC_SUPABASE_ANON_KEY` retained as a legacy fallback. Middleware validates protected routes, server-side clients read secure cookies, and auth server actions handle login, signup, password reset, callback exchange, and logout. Missing Supabase configuration fails fast through `getSupabaseEnv()`.

## AI Pipeline

AI feature services use Gemini through service-specific prompt builders and response parsers. Each pipeline follows the same flow: validate user/project context, assemble structured prompts, call the Gemini client or feature service, parse into typed domain models, persist results through repositories, and expose the result through server actions.

## Background Jobs

The jobs layer includes queueing, worker dispatch, progress tracking, automation services, notifications, and the `/api/jobs/process` handler. `JOB_WORKER_SECRET` protects worker execution. `QSTASH_TOKEN` and `QSTASH_PUBLISH_URL` can be configured for external dispatch without requiring a third-party integration in the app code.

## RBAC

Workspace and organization access is enforced through workspace services, permission services, access-control services, invitation services, route protection, and admin-only checks. Admin access can be bootstrapped with `ADMIN_USER_IDS`.

## Analytics

Analytics services generate snapshots, trends, benchmarks, insights, exports, and dashboard data. Analytics reads from project and feature records through repository boundaries and records point-in-time snapshots for operational review.

## Copilot

The copilot layer combines conversation services, context retrieval, prompt building, token optimization, memory management, streaming, and conversation persistence. It uses the existing project context and AI client without adding separate runtime infrastructure.

## Database Design

Prisma defines the PostgreSQL schema for users, projects, analyses, lean canvas, personas, market opportunity, competitors, strategy, roadmap, reports, health snapshots, copilot conversations, analytics, notifications, background jobs, collaboration, RBAC, and admin data. Migrations are chronological and deployed with `prisma migrate deploy`.

## System Hardening

The system services layer provides security headers, CSRF origin checks, rate limiting, logging, metrics, cache primitives, diagnostics, resilience helpers, health checks, readiness checks, and status reporting. Production monitoring integration points are documented without adding vendor SDKs.
