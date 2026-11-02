import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { version: string };

function gitLog() {
  try {
    return execSync('git log --pretty=format:%s', { cwd: root, encoding: 'utf8' })
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

const groups = new Map<string, string[]>([
  ['Features', []],
  ['Fixes', []],
  ['Documentation', []],
  ['Maintenance', []],
]);

for (const subject of gitLog()) {
  if (/^feat(?:\(.+\))?:/.test(subject)) groups.get('Features')?.push(subject);
  else if (/^fix(?:\(.+\))?:/.test(subject)) groups.get('Fixes')?.push(subject);
  else if (/^docs(?:\(.+\))?:/.test(subject)) groups.get('Documentation')?.push(subject);
  else groups.get('Maintenance')?.push(subject);
}

const today = new Date().toISOString().slice(0, 10);
const sections = [...groups.entries()]
  .map(([title, entries]) => {
    const lines = entries.length > 0 ? entries.map((entry) => `- ${entry}`) : ['- Release packaging and operational readiness updates.'];
    return [`### ${title}`, ...lines].join('\n');
  })
  .join('\n\n');

const changelog = `# Changelog

All notable changes to StartupPilot AI are tracked in this file.

## [${packageJson.version}] - ${today}

${sections}
`;

writeFileSync(resolve(root, 'CHANGELOG.md'), `${changelog}\n`);
console.log(`CHANGELOG.md generated for ${packageJson.version}`);
