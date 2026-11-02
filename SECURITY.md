# Security

## Authentication

Supabase Auth is the identity boundary. Supabase URL and anon key are required at runtime. Protected routes are enforced through middleware and server-side auth checks.

## Authorization

Workspace, organization, member, invitation, and admin flows use RBAC services and repository checks. Admin access is limited to users resolved by admin services and `ADMIN_USER_IDS`.

## Headers and Browser Protections

The middleware applies production security headers, including content security policy, frame denial, content-type protection, referrer policy, permissions policy, and HSTS in production.

## Request Protection

Unsafe cross-origin requests are rejected by origin checks. Rate limiting guards repeated requests. Worker routes require `JOB_WORKER_SECRET`.

## Secrets Management

Never commit `.env`, `.env.local`, production dumps, service keys, or generated secret material. Use platform secret stores for production and staging. Rotate credentials when team membership changes, a secret is exposed, or a vendor reports compromise.

See [docs/operations/secrets-management.md](/Users/devil03/Desktop/Tech%20PROJECT/docs/operations/secrets-management.md).

## Security Review Checklist

- Verify route protection for new pages and route handlers.
- Verify RBAC for organization, workspace, and admin access.
- Confirm no secrets appear in logs, errors, artifacts, or client bundles.
- Confirm migrations do not expose or weaken data constraints.
- Run lint, typecheck, tests, coverage, production build, and e2e checks.
