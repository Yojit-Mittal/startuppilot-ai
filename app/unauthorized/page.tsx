import { FallbackPage } from '@/components/system';

export default function UnauthorizedPage() {
  return <FallbackPage statusCode={401} title="Sign in required" description="Please sign in again to continue." actionHref="/login" actionLabel="Sign in" />;
}
