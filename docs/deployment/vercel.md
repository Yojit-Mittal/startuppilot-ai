# Vercel Deployment Guide

## Prerequisites

- Vercel project connected to the repository.
- External PostgreSQL database with pooled and direct URLs.
- Supabase project configured with production redirect URLs.
- Node.js 22+ build runtime.

## Environment Variables

Set all required variables from `.env.example` in Vercel Project Settings. Use Vercel environment variables for `NEXT_PUBLIC_APP_URL`, Supabase keys, PostgreSQL URLs, Gemini key, and worker secret.

For the detailed production checklist, use `docs/operations/vercel.md`.

## Database Setup

Create PostgreSQL outside Vercel or through an approved managed provider. Use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL`. Run migrations in CI/CD or a controlled release terminal with `pnpm db:deploy`.

## Deployment Steps

1. Import the repository into Vercel.
2. Set install command to `pnpm install --frozen-lockfile`.
3. Set build command to `pnpm build`.
4. Set output to the default Next.js output.
5. Configure all production environment variables.
6. Run the Deployment workflow or trigger a Vercel production deployment from the release tag.

## Verification

Check `/health`, `/ready`, `/status`, login, dashboard, admin, AI request, and job processing.

## Rollback

Use Vercel's previous deployment promotion. Confirm schema compatibility before rollback. If schema is incompatible, use a roll-forward patch or restore from the pre-migration backup.
