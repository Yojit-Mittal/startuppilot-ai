import Link from 'next/link';
import { Rocket } from 'lucide-react';
import { APP_NAME } from '@/constants';

const exploreLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'FAQ', href: '#faq' },
];

const accountLinks = [
  { label: 'Sign In', href: '/login' },
  { label: 'Create Account', href: '/signup' },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-secondary/20">
      <div className="container mx-auto px-4 py-14 md:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.65fr)_minmax(0,0.65fr)] md:gap-8">
          <div className="max-w-sm">
            <Link href="/" className="flex w-fit items-center gap-2.5 text-base font-semibold text-foreground transition-colors hover:text-primary">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Rocket className="h-5 w-5" />
              </span>
              {APP_NAME}
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              AI-assisted startup research, planning, and idea validation in one focused workspace.
            </p>
          </div>

          <nav aria-label="Explore StartupPilot">
            <h2 className="text-sm font-semibold text-foreground">Explore</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account links">
            <h2 className="text-sm font-semibold text-foreground">Account</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Built for thoughtful startup exploration.</p>
          <p>&copy; {new Date().getFullYear()} {APP_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
