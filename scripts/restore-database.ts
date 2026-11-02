import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const databaseUrl = process.env.DATABASE_URL;
const backupPath = process.argv[2] ? resolve(process.cwd(), process.argv[2]) : '';

if (!databaseUrl) {
  console.error('DATABASE_URL is required to restore a backup.');
  process.exit(1);
}

if (!backupPath || !existsSync(backupPath)) {
  console.error('Pass a valid backup dump path, for example: pnpm restore:db backups/startuppilot.dump');
  process.exit(1);
}

const result = spawnSync('pg_restore', ['--clean', '--if-exists', '--no-owner', '--no-acl', '--dbname', databaseUrl, backupPath], {
  stdio: 'inherit',
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log(`Database restored from ${backupPath}`);
