# StartupPilot AI

StartupPilot AI is a production-ready SaaS workspace for founders and operators to analyze startup ideas, generate strategic artifacts, manage execution, collaborate with teams, track health, and monitor operational readiness.

## Features

- Authentication and protected dashboard flows through Supabase.
- Project management, organizations, workspaces, invitations, and RBAC.
- AI startup analysis, lean canvas, customer personas, market opportunity, competitor analysis, strategy, roadmap, and copilot workflows.
- Investor readiness, report generation, analytics, startup health, notifications, and background jobs.
- Production hardening with security headers, rate limiting, health endpoints, diagnostics, logging, metrics, and resilience utilities.

## Architecture

StartupPilot AI runs on Next.js 15, React 19, TypeScript, Prisma, PostgreSQL, and Supabase Auth. Server actions and route handlers coordinate feature services, repository classes isolate persistence, and Prisma owns schema migrations.

See [ARCHITECTURE.md](/Users/devil03/Desktop/Tech%20PROJECT/ARCHITECTURE.md) for the full system map.

## Tech Stack

- Next.js 15 App Router
- React 19
- TypeScript
- Prisma ORM
- PostgreSQL
- Supabase Auth
- Gemini API through the server-only Google Gen AI SDK
- Docker and Docker Compose
- GitHub Actions
- Node.js 22+ LTS

## Local Setup

1. Install Node.js from `.node-version` and enable Corepack.
2. Install dependencies with `pnpm install`.
3. Copy `.env.example` to `.env.local` and fill required values.
4. Generate Prisma client with `pnpm db:generate`.
5. Apply local migrations with `pnpm db:migrate`.
6. Seed local data with `pnpm db:seed` when needed.
7. Start development with `pnpm dev`.

## Environment Variables

The minimum required production variables are `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`, `GEMINI_API_KEY`, and `JOB_WORKER_SECRET`. Existing deployments can temporarily use `NEXT_PUBLIC_SUPABASE_ANON_KEY` as a fallback.

See [docs/operations/environment.md](/Users/devil03/Desktop/Tech%20PROJECT/docs/operations/environment.md) for the full reference.

## Development Workflow

- `pnpm dev` starts the Next.js app.
- `pnpm lint` checks Next.js lint rules.
- `pnpm typecheck` runs strict TypeScript checks.
- `pnpm test` runs Vitest tests.
- `pnpm test:e2e` runs Playwright e2e tests against a production build.
- `pnpm coverage` generates coverage reports.

## Testing

CI runs dependency installation, Prisma generation, migrations, linting, type checking, unit tests, integration tests, coverage, production build, and Playwright browser tests.

## Deployment

The production path is:

1. Build a tested release from a semantic version tag.
2. Run `pnpm db:status` and `pnpm db:deploy` against the target database.
3. Build the Next.js standalone app or Docker image.
4. Deploy the image or hosted app.
5. Verify `/health`, `/ready`, and `/status`.

See [DEPLOYMENT.md](/Users/devil03/Desktop/Tech%20PROJECT/DEPLOYMENT.md).

## Folder Structure

```text
app/                  Next.js routes, layouts, pages, route handlers, and server actions
components/           UI, dashboard, feature panels, admin, and system views
config/               Environment and build metadata configuration
constants/            Shared product constants
docs/                 Provider and operational documentation
e2e/                  Playwright production-hardening tests
hooks/                Shared React hooks
lib/                  Validation, utilities, auth, Prisma, and Supabase helpers
prisma/               Schema, migrations, and seed script
repositories/         Database access layer
scripts/              Deployment, release, changelog, backup, and restore tooling
services/             Business, AI, jobs, monitoring, and system services
tests/                Unit and component tests
types/                Shared TypeScript types
```

## Contributing

Use conventional commits, keep changes scoped, run the verification commands before opening a pull request, and update docs when operational behavior changes. See [CONTRIBUTING.md](/Users/devil03/Desktop/Tech%20PROJECT/CONTRIBUTING.md).

## License

Proprietary by default until a distribution license is selected.
