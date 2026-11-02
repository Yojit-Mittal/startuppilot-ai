# Release Management

## Versioning

StartupPilot AI uses semantic versioning: `major.minor.patch`. The version must match in `package.json`, `VERSION`, and the release tag.

## Conventional Commits

Use `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, and `ci` commit prefixes. Changelog generation groups commits by these prefixes.

## Release Checklist

1. Confirm scope does not mix unrelated product and infrastructure changes.
2. Update `package.json`, `VERSION`, and `CHANGELOG.md`.
3. Run `pnpm release:check`.
4. Run lint, typecheck, tests, coverage, build, and e2e checks.
5. Confirm database migration notes and rollback notes.
6. Create tag `v<version>`.
7. Let the Release workflow create the artifact.
8. Run the Deployment workflow for staging.
9. Promote the same artifact to production.
10. Verify post-deployment health checks.

## Changelog Generation

Run `pnpm changelog` to regenerate `CHANGELOG.md` from conventional commit subjects. Review and edit the generated entry before tagging.

## Build Metadata

`config/version.ts` exposes version, commit SHA, build time, and deployment environment. `/health` includes this metadata so operators can confirm which build is serving traffic.
