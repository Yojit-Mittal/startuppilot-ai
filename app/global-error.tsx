'use client';

import { FallbackPage } from '@/components/system';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <FallbackPage statusCode={500} title="Application unavailable" description="A critical error interrupted the application." onRetry={reset} />
      </body>
    </html>
  );
}
