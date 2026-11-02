# Secrets Management

## API Keys

Store `GEMINI_API_KEY`, `QSTASH_TOKEN`, and provider credentials in the deployment platform secret store. Never expose server-only keys with `NEXT_PUBLIC_` prefixes.

## JWT and Worker Secrets

`JOB_WORKER_SECRET` must be at least 16 random characters and unique per environment. Rotate immediately if worker logs, CI output, or chat transcripts expose it.

## Database Credentials

Use separate credentials for development, staging, production runtime, and production migrations when possible. Restrict migration credentials to CI/CD or approved operators.

## Environment Variables

Keep `.env.local` and `.env` out of version control. `.env.example` is the only committed environment file.

## Rotation Strategy

- Rotate production secrets at least quarterly.
- Rotate immediately after employee offboarding from privileged systems.
- Rotate after any accidental exposure.
- Rotate database credentials after restoring from compromised infrastructure.
- Validate `/ready` and core workflows after every rotation.
