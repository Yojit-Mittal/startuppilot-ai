import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type PackageJson = {
  version: string;
};

const root = resolve(__dirname, '..');
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as PackageJson;
const versionFile = readFileSync(resolve(root, 'VERSION'), 'utf8').trim();
const changelog = readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8');
const tag = process.env.GITHUB_REF_NAME ?? process.env.RELEASE_TAG ?? '';
const semver = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const failures: string[] = [];

if (!semver.test(packageJson.version)) {
  failures.push(`package.json version is not semantic: ${packageJson.version}`);
}

if (versionFile !== packageJson.version) {
  failures.push(`VERSION (${versionFile}) does not match package.json (${packageJson.version})`);
}

if (tag && tag !== `v${packageJson.version}`) {
  failures.push(`Release tag ${tag} does not match package version v${packageJson.version}`);
}

if (!changelog.includes(`## [${packageJson.version}]`)) {
  failures.push(`CHANGELOG.md does not contain an entry for ${packageJson.version}`);
}

if (failures.length > 0) {
  console.error('Release validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Release validation passed for v${packageJson.version}`);
