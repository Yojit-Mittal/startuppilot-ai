import type { NavItem } from '@/types';

export const LANDING_NAV: NavItem[] = [
  { title: 'Features', href: '#features' },
  { title: 'How It Works', href: '#how-it-works' },
  { title: 'FAQ', href: '#faq' },
];

export const DASHBOARD_NAV: NavItem[] = [
  { title: 'Overview', href: '/dashboard', icon: 'layout-dashboard' },
  { title: 'Analyses', href: '/dashboard/analyses', icon: 'brain' },
  { title: 'Reports', href: '/dashboard/reports', icon: 'file-text' },
  { title: 'Analytics', href: '/dashboard/analytics', icon: 'bar-chart-3' },
  { title: 'Settings', href: '/dashboard/settings', icon: 'settings' },
];
