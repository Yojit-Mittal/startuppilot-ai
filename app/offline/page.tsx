import { FallbackPage } from '@/components/system';

export default function OfflinePage() {
  return <FallbackPage statusCode="Offline" title="You are offline" description="Reconnect to continue using live workspace data." actionHref="/dashboard" actionLabel="Retry dashboard" />;
}
