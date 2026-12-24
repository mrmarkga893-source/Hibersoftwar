import type {
  Invoice,
  PortalData,
  Role,
  ViewKey,
} from './types';

export const ROLES: Record<Role, ViewKey[]> = {
  Admin: ['dash', 'notes', 'prj', 'pay', 'cus', 'req', 'stu', 'app', 'site', 'prt', 'news', 'team'],
  'Co-Founder': ['dash', 'notes', 'prj', 'pay', 'cus', 'req', 'stu', 'app', 'site', 'prt', 'news', 'team'],
  'Team Leader': ['dash', 'notes', 'prj', 'req', 'stu', 'app', 'team'],
  'Sales Manager': ['dash', 'notes', 'req', 'cus', 'prj', 'pay', 'app', 'prt', 'news'],
  Trainer: ['dash', 'notes', 'stu', 'prj'],
  'Content Editor': ['dash', 'notes', 'site', 'prt', 'news'],
};

export const ROLE_NAMES = Object.keys(ROLES) as Role[];

export const DEMO_USERS: { role: Role; name: string; email: string }[] = [
  { role: 'Co-Founder', name: 'Tibebu Tefer', email: 'tibebu@hibretcore.demo' },
  { role: 'Co-Founder', name: 'Mequannt Gashew', email: 'mequannt@hibretcore.demo' },
  { role: 'Team Leader', name: 'Mequannent Worku', email: 'mworku@hibretcore.demo' },
];

export const DEMO_PASSWORD = 'demo123';

export type IconName =
  | 'layout-dashboard'
  | 'book-open'
  | 'globe'
  | 'users'
  | 'graduation-cap'
  | 'handshake'
  | 'user-plus'
  | 'building-2'
  | 'building'
  | 'kanban'
  | 'wallet'
  | 'log-out'
  | 'triangle-alert'
  | 'bell'
  | 'x'
  | 'message-square-plus'
  | 'pencil'
  | 'trash-2'
  | 'send'
  | 'image'
  | 'arrow-left'
  | 'arrow-right'
  | 'plus'
  | 'file-plus'
  | 'rocket'
  | 'shield-check'
  | 'user'
  | 'check'
  | 'eye'
  | 'moon'
  | 'sun'
  | 'search'
  | 'download';

export const NAV: Record<ViewKey, { label: string; icon: IconName }> = {
  dash: { label: 'Dashboard', icon: 'layout-dashboard' },
  notes: { label: 'My Notebook', icon: 'book-open' },
  site: { label: 'Manage Website', icon: 'globe' },
  prt: { label: 'Manage Partners', icon: 'handshake' },
  news: { label: "What's New", icon: 'bell' },
  team: { label: 'Team', icon: 'users' },
  stu: { label: 'Students and interns', icon: 'graduation-cap' },
  app: { label: 'Join applications', icon: 'user-plus' },
  req: { label: 'Organisation requests', icon: 'building-2' },
  prj: { label: 'Projects', icon: 'kanban' },
  pay: { label: 'Payments', icon: 'wallet' },
  cus: { label: 'Customers', icon: 'building' },
};

export type Tone = 'b' | 'w' | 'o' | 'x';

export const TONE: Record<string, Tone> = {
  New: 'b',
  Contacted: 'w',
  'Meeting set': 'w',
  'Proposal sent': 'w',
  Interview: 'w',
  Enrolled: 'o',
  Completed: 'o',
  Hired: 'o',
  Won: 'o',
  Declined: 'x',
  Lost: 'x',
  Paid: 'o',
  Pending: 'w',
  Overdue: 'x',
  Active: 'o',
  Prospect: 'b',
  Planning: 'b',
  Building: 'w',
  Testing: 'w',
  Delivered: 'o',
};

export const STAGES = ['Planning', 'Building', 'Testing', 'Delivered'];

export function initials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export function etb(amount: number): string {
  return `${amount.toLocaleString('en-US')} ETB`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(days: number): string {
  return new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
}

export type InvoiceStatus = 'Paid' | 'Overdue' | 'Pending';

export function invoiceStatus(invoice: Invoice, today: string): InvoiceStatus {
  if (invoice.paid) return 'Paid';
  return invoice.due < today ? 'Overdue' : 'Pending';
}

export function sumAmount(items: { amount: number }[]): number {
  return items.reduce((total, item) => total + item.amount, 0);
}

export function pipelineBarData(data: PortalData, kind: 'stu' | 'app' | 'req') {
  const pipeline = data.pipelines[kind];
  const counts = pipeline.statuses.map((status) => ({
    status,
    count: pipeline.entries.filter((entry) => entry.status === status).length,
  }));
  const summary = pipeline.statuses
    .map((status) => `${status} ${counts.find((c) => c.status === status)?.count ?? 0}`)
    .join(', ');
  return { title: pipeline.title, counts, summary };
}

export function getWebsiteOrigin(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  return process.env.NEXT_PUBLIC_WEBSITE_URL || 'http://127.0.0.1:3000';
}
