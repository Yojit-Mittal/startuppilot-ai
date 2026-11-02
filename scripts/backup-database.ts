import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const databaseUrl = process.env.DATABASE_URL;
const outputDir = process.env.BACKUP_DIR ?? resolve(process.cwd(), 'backups');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outputPath = resolve(outputDir, `startuppilot-${stamp}.dump`);

if (!databaseUrl) {
  console.error('DATABASE_URL is required to create a backup.');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });

const result = spawnSync('pg_dump', ['--format=custom', '--no-owner', '--no-acl', '--file', outputPath, databaseUrl], {
  stdio: 'inherit',
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log(`Database backup created at ${outputPath}`);
