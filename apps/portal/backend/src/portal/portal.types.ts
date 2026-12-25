export type Role =
  | 'Admin'
  | 'Co-Founder'
  | 'Team Leader'
  | 'Sales Manager'
  | 'Trainer'
  | 'Content Editor';

export type ViewKey =
  | 'dash'
  | 'notes'
  | 'site'
  | 'prt'
  | 'news'
  | 'team'
  | 'stu'
  | 'app'
  | 'req'
  | 'prj'
  | 'pay'
  | 'cus';

export type PipelineKind = 'stu' | 'app' | 'req';

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  role: Role;
  email: string;
  username?: string;
  password?: string;
  reportsTo?: string;
  phone?: string;
  department?: string;
  bio?: string;
  photo?: string;
  website: boolean;
}

export interface Note {
  text: string;
  by: string;
  at: string;
}

export interface PipelineEntry {
  id: number;
  name: string;
  status: string;
  date: string;
  owner: string;
  fields: Record<string, string>;
  notes: Note[];
  converted?: boolean;
}

export interface Pipeline {
  title: string;
  statuses: string[];
  fields: string[];
  entries: PipelineEntry[];
}

export interface LogEntry {
  kind: ViewKey;
  text: string;
  at: string;
}

export type TextSection =
  | 'header'
  | 'hero'
  | 'developed'
  | 'services'
  | 'vision'
  | 'partners'
  | 'contact'
  | 'footer';

export interface TextBlock {
  id: string;
  section?: TextSection;
  title: string;
  value: string;
  published: string;
}

export interface NavLinkItem {
  id: string;
  href: string;
  label: string;
  website: boolean;
}

export interface DevelopedItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  image?: string;
  demoUrl?: string;
  highlights: string[];
  stack: string[];
  categoryFilter: string;
  website: boolean;
}

export interface PartnerItem {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  highlights: string[];
  website: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  image?: string;
  linkUrl?: string;
  date: string;
  website: boolean;
}

export interface JobItem {
  id: string;
  title: string;
  department: string;
  type: string;
  location: string;
  description: string;
  website: boolean;
}

export interface MediaItem {
  id: string;
  name: string;
  src?: string;
  live: boolean;
}

export interface Feature {
  id: string;
  title: string;
  description: string;
  website: boolean;
}

export interface Customer {
  id: string;
  name: string;
  sector: string;
  contact: string;
  status: 'Active' | 'Prospect';
  website: boolean;
}

export interface ProjectChecklistItem {
  label: string;
  checked: boolean;
}

export interface Project {
  id: number;
  name: string;
  customer: string;
  stage: string;
  progress: number;
  due: string;
  owner: string;
  budget: number;
  priority?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  businessType?: string;
  requirements?: string;
  designNotes?: string;
  techStack?: string;
  deliveredDate?: string;
  paymentMethod?: string;
  onlineAgreementConfirmed?: boolean;
  customerSignatureName?: string;
  checklist?: ProjectChecklistItem[];
}

export interface Invoice {
  id: number;
  number: string;
  customer: string;
  description: string;
  amount: number;
  due: string;
  paid: boolean;
}

export interface PersonalNoteTask {
  label: string;
  done: boolean;
}

export interface PersonalNoteComment {
  id: string;
  authorName: string;
  authorEmail: string;
  text: string;
  createdAt: string;
}

export interface PersonalNote {
  id: string;
  ownerEmail: string;
  ownerName: string;
  title: string;
  content: string;
  planType: 'Daily' | 'Weekly' | 'Team Activity' | 'Idea / Memo' | 'Reading & Books';
  source?: string;
  keyTakeaway?: string;
  visibility?: 'private' | 'shared' | 'team';
  mentions?: string[];
  comments?: PersonalNoteComment[];
  targetDate: string;
  priority: 'Normal' | 'High' | 'Urgent';
  color: 'blue' | 'amber' | 'emerald' | 'purple';
  tasks: PersonalNoteTask[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PortalData {
  team: TeamMember[];
  pipelines: Record<PipelineKind, Pipeline>;
  log: LogEntry[];
  texts: TextBlock[];
  navLinks?: NavLinkItem[];
  developed?: DevelopedItem[];
  partners?: PartnerItem[];
  whatsNew?: NewsItem[];
  jobs?: JobItem[];
  media: MediaItem[];
  features: Feature[];
  customers: Customer[];
  projects: Project[];
  invoices: Invoice[];
  notebook?: PersonalNote[];
  counters: { pipeline: number; project: number; invoice: number };
}

export interface PublicUser {
  name: string;
  title: string;
  role: Role;
  email: string;
}

export interface PortalState {
  user: PublicUser;
  permissions: ViewKey[];
  data: PortalData;
}

export const ROLES: Record<Role, ViewKey[]> = {
  Admin: ['dash', 'notes', 'prj', 'pay', 'cus', 'req', 'stu', 'app', 'site', 'prt', 'news', 'team'],
  'Co-Founder': ['dash', 'notes', 'prj', 'pay', 'cus', 'req', 'stu', 'app', 'site', 'prt', 'news', 'team'],
  'Team Leader': ['dash', 'notes', 'prj', 'req', 'stu', 'app', 'team'],
  'Sales Manager': ['dash', 'notes', 'req', 'cus', 'prj', 'pay', 'app', 'prt', 'news'],
  Trainer: ['dash', 'notes', 'stu', 'prj'],
  'Content Editor': ['dash', 'notes', 'site', 'prt', 'news'],
};

export const ROLE_NAMES = Object.keys(ROLES) as Role[];

export const DEMO_PASSWORD =
  process.env.PORTAL_DEFAULT_PASSWORD?.trim() || 'Hibret@Staff2026!';
