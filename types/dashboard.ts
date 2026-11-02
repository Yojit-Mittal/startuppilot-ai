export interface NavItem {
  title: string;
  href: string;
  icon: string; // lucide icon name
  badge?: string;
  disabled?: boolean;
}

export interface SidebarGroup {
  label?: string;
  items: NavItem[];
}

export interface StatsCardData {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: string;
  description: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'project' | 'analysis' | 'report' | 'account';
}

export interface ProjectCard {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'draft' | 'archived';
  stage: string;
  updatedAt: string;
  score: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}
