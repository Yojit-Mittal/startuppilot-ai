# Contributing

## Development Standards

- Use Node.js 22+ LTS and pnpm through Corepack.
- Keep changes scoped to the feature or operational surface being modified.
- Follow existing service, repository, validation, and component patterns.
- Add or update tests when behavior changes.
- Update operational documentation when deployment, security, database, or release behavior changes.

## Commit Format

Use Conventional Commits:

```text
feat: add a user-facing capability
fix: correct a defect
docs: update documentation
test: add or adjust tests
refactor: improve code structure without behavior changes
chore: update tooling or maintenance files
ci: update automation
```

## Pull Request Checklist

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm coverage`
- `pnpm build`
- `pnpm test:e2e`
- `pnpm release:check` for release branches or tags
- `pnpm deploy:check` when deployment configuration changes

## Branching

Use short-lived branches from `main`. Release tags must match the version in both `package.json` and `VERSION`.

## Review Focus

Reviews should prioritize security, access control, database migrations, breaking route changes, billing behavior, and operational regressions.
