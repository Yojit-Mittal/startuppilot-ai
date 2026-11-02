import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

const root = resolve(__dirname, '..');

const requiredEnv = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  GEMINI_API_KEY: z.string().min(1),
  JOB_WORKER_SECRET: z.string().min(16),
}).refine((value) => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  message: 'Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or the legacy NEXT_PUBLIC_SUPABASE_ANON_KEY.',
  path: ['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'],
});

const optionalChecks = [
  'ADMIN_USER_IDS',
  'JOB_WORKER_URL',
  'QSTASH_TOKEN',
  'QSTASH_PUBLISH_URL',
  'NEXT_PUBLIC_APP_VERSION',
  'NEXT_PUBLIC_BUILD_TIME',
  'NEXT_PUBLIC_COMMIT_SHA',
  'NEXT_PUBLIC_DEPLOYMENT_ENV',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
];

const fileChecks = [
  'Dockerfile',
  'Dockerfile.dev',
  'docker-compose.yml',
  'docker-compose.dev.yml',
  '.dockerignore',
  '.env.example',
  'DEPLOYMENT.md',
  'OPERATIONS.md',
  'SECURITY.md',
  'CHANGELOG.md',
  '.github/workflows/ci.yml',
  '.github/workflows/release.yml',
  '.github/workflows/deploy.yml',
];

const envResult = requiredEnv.safeParse(process.env);
const migrationDir = resolve(root, 'prisma/migrations');
const migrations = existsSync(migrationDir)
  ? readdirSync(migrationDir).filter((entry) => entry !== 'migration_lock.toml')
  : [];

const report = {
  checkedAt: new Date().toISOString(),
  requiredEnvironment: envResult.success ? 'pass' : envResult.error.flatten().fieldErrors,
  optionalEnvironment: Object.fromEntries(optionalChecks.map((key) => [key, Boolean(process.env[key])])),
  files: Object.fromEntries(fileChecks.map((file) => [file, existsSync(resolve(root, file))])),
  migrations: {
    count: migrations.length,
    lockFile: existsSync(resolve(migrationDir, 'migration_lock.toml')),
  },
  version: readFileSync(resolve(root, 'VERSION'), 'utf8').trim(),
};

console.log(JSON.stringify(report, null, 2));

const missingFiles = Object.entries(report.files)
  .filter(([, present]) => !present)
  .map(([file]) => file);

if (!envResult.success || missingFiles.length > 0 || migrations.length === 0) {
  process.exit(1);
}
