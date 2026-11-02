import type { LucideIcon } from "lucide-react";

export interface DashboardUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}
