import Link from 'next/link';
import { Compass } from 'lucide-react';
import { APP_NAME } from '@/constants';

const exploreLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
];

const accountLinks = [
  { label: 'Sign In', href: '/login' },
  { label: 'Create Account', href: '/signup' },
];

export function Footer() {
  return (
    <footer className="border-t border-gray-900 bg-slate-950 text-gray-400">
      <div className="container mx-auto px-4 py-14 md:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.65fr)_minmax(0,0.65fr)] md:gap-8">
          <div className="max-w-sm">
            <Link
              href="/"
              className="flex w-fit items-center gap-2.5 text-base font-semibold text-gray-100 transition-colors hover:text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-900 border border-gray-800 text-violet-400">
                <Compass className="h-4.5 w-4.5" />
              </span>
              {APP_NAME}
            </Link>
            <p className="mt-4 text-sm leading-6 text-gray-400">
              AI-assisted startup research, planning, and idea validation in one focused workspace.
            </p>
          </div>

          <nav aria-label="Explore StartupPilot">
            <h2 className="text-sm font-semibold text-gray-200">Explore</h2>
            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-gray-100">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account links">
            <h2 className="text-sm font-semibold text-gray-200">Account</h2>
            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-gray-100">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-gray-900 pt-6 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} StartupPilot AI. Built for high-conviction founders.</p>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-gray-400 transition-colors">Privacy</Link>
            <Link href="/" className="hover:text-gray-400 transition-colors">Terms</Link>
            <Link href="/" className="hover:text-gray-400 transition-colors">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
