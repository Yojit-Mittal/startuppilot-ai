import { FallbackPage } from '@/components/system';

export default function ForbiddenPage() {
  return <FallbackPage statusCode={403} title="Access denied" description="Your account does not have permission to open this area." actionHref="/dashboard" actionLabel="Back to dashboard" />;
}
