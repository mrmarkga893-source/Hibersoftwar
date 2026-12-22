export type Role = 'Admin' | 'Sales Manager' | 'Trainer' | 'Content Editor';

export type ViewKey =
  | 'dash'
  | 'site'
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

export interface TextBlock {
  id: string;
  title: string;
  value: string;
  published: string;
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

export interface Project {
  id: number;
  name: string;
  customer: string;
  stage: string;
  progress: number;
  due: string;
  owner: string;
  budget: number;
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

export interface PortalData {
  team: TeamMember[];
  pipelines: Record<PipelineKind, Pipeline>;
  log: LogEntry[];
  texts: TextBlock[];
  media: MediaItem[];
  features: Feature[];
  customers: Customer[];
  projects: Project[];
  invoices: Invoice[];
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
  Admin: ['dash', 'prj', 'pay', 'cus', 'req', 'stu', 'app', 'site', 'team'],
  'Sales Manager': ['dash', 'req', 'cus', 'prj', 'pay', 'app'],
  Trainer: ['dash', 'stu', 'prj'],
  'Content Editor': ['dash', 'site'],
};

export const ROLE_NAMES = Object.keys(ROLES) as Role[];

export const DEMO_PASSWORD = 'demo123';
