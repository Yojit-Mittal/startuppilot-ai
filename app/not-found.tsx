import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="relative z-10 flex max-w-md flex-col items-center text-center">
        <p className="text-overline mb-3">404 Error</p>
        <h1 className="text-heading mb-3">Page not found</h1>
        <p className="text-body-lg mb-8 text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you
          back on track.
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
