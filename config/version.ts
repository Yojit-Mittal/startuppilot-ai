import packageJson from '@/package.json';

export type BuildMetadata = {
  version: string;
  commitSha: string;
  buildTime: string;
  deploymentEnvironment: string;
};

export function getBuildMetadata(): BuildMetadata {
  return {
    version: process.env.NEXT_PUBLIC_APP_VERSION ?? packageJson.version,
    commitSha:
      process.env.NEXT_PUBLIC_COMMIT_SHA ??
      process.env.VERCEL_GIT_COMMIT_SHA ??
      process.env.RENDER_GIT_COMMIT ??
      'local',
    buildTime: process.env.NEXT_PUBLIC_BUILD_TIME ?? 'local',
    deploymentEnvironment: process.env.NEXT_PUBLIC_DEPLOYMENT_ENV ?? process.env.NODE_ENV ?? 'development',
  };
}
