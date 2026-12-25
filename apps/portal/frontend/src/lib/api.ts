import type { PortalState, Role } from './types';

function getPortalApiUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  return (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4100').replace(
    /\/$/,
    '',
  );
}

const TOKEN_KEY = 'hibret_portal_token';

let token: string | null = null;

function readToken(): string {
  if (token !== null) return token;
  if (typeof window === 'undefined') return '';
  token = window.localStorage.getItem(TOKEN_KEY) ?? '';
  return token;
}

export function setToken(value: string): void {
  token = value;
  if (typeof window !== 'undefined') {
    if (value) window.localStorage.setItem(TOKEN_KEY, value);
    else window.localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function call<T>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {};
  const current = readToken();
  if (current) headers.Authorization = `Bearer ${current}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${getPortalApiUrl()}/api/portal${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Cannot reach the portal API. Make sure it is running on port 4100.',
      0,
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Keep null when the API does not return JSON.
  }

  if (!response.ok) {
    const raw = payload as { message?: string | string[] } | null;
    const message = Array.isArray(raw?.message)
      ? raw.message.join(', ')
      : raw?.message || 'The request failed. Please try again.';
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

function action<T>(path: string, body?: unknown): Promise<PortalState> {
  return call<PortalState>('POST', path, body);
}

export const portalApi = {
  login(email: string, password: string) {
    return call<{ token: string; state: PortalState }>('POST', '/auth/login', {
      email,
      password,
    });
  },
  logout() {
    return call<{ ok: true }>('POST', '/auth/logout');
  },
  state() {
    return call<PortalState>('GET', '/state');
  },

  publishText(id: string, value: string) {
    return action(`/site/texts/${id}/publish`, { value });
  },
  addMedia(name: string, dataUrl: string) {
    return action('/site/media', { name, dataUrl });
  },
  toggleMedia(id: string) {
    return action(`/site/media/${id}/toggle`);
  },
  removeMedia(id: string) {
    return action(`/site/media/${id}/remove`);
  },
  addFeature(title: string, description: string) {
    return action('/site/features', { title, description });
  },
  toggleFeature(id: string) {
    return action(`/site/features/${id}/toggle`);
  },
  removeFeature(id: string) {
    return action(`/site/features/${id}/remove`);
  },
  addNavLink(label: string, href: string) {
    return action('/site/nav-links', { label, href });
  },
  toggleNavLink(id: string) {
    return action(`/site/nav-links/${id}/toggle`);
  },
  updateNavLink(id: string, label: string, href: string) {
    return action(`/site/nav-links/${id}/update`, { label, href });
  },
  removeNavLink(id: string) {
    return action(`/site/nav-links/${id}/remove`);
  },
  addDeveloped(payload: {
    badge: string;
    title: string;
    subtitle: string;
    icon?: string;
    accent?: string;
    image?: string;
    demoUrl?: string;
    highlightsText?: string;
    stackText?: string;
    categoryFilter?: string;
  }) {
    return action('/site/developed', payload);
  },
  toggleDeveloped(id: string) {
    return action(`/site/developed/${id}/toggle`);
  },
  removeDeveloped(id: string) {
    return action(`/site/developed/${id}/remove`);
  },
  addPartner(payload: {
    name: string;
    category: string;
    description: string;
    icon?: string;
    highlightsText?: string;
  }) {
    return action('/site/partners', payload);
  },
  togglePartner(id: string) {
    return action(`/site/partners/${id}/toggle`);
  },
  updatePartner(
    id: string,
    payload: {
      name: string;
      category: string;
      description: string;
      icon?: string;
      highlightsText?: string;
    },
  ) {
    return action(`/site/partners/${id}/update`, payload);
  },
  removePartner(id: string) {
    return action(`/site/partners/${id}/remove`);
  },
  getPartnerProposals() {
    return call<
      {
        id: string;
        organizationName: string;
        contactName: string;
        email: string;
        title: string;
        category: string;
        summary: string;
        timeline: string;
        status: 'Under Review' | 'Approved' | 'Changes Requested';
        reviewNote: string;
        messages?: {
          id: string;
          sender: 'partner' | 'staff';
          senderName: string;
          text: string;
          attachments?: {
            name: string;
            mimeType: string;
            size: number;
            dataUrl: string;
          }[];
          createdAt: string;
        }[];
        attachments: { name: string; mimeType: string; dataUrl: string }[];
        createdAt: string;
      }[]
    >('GET', '/site/partner-proposals');
  },
  reviewPartnerProposal(
    id: string,
    status: 'Approved' | 'Changes Requested' | 'Under Review',
    reviewNote?: string,
  ) {
    return call('POST', `/site/partner-proposals/${id}/review`, {
      status,
      reviewNote,
    });
  },
  sendPartnerChatMessage(
    id: string,
    text: string,
    attachments: {
      name: string;
      mimeType: string;
      size: number;
      dataUrl: string;
    }[] = [],
  ) {
    return call('POST', `/site/partner-proposals/${id}/messages`, {
      text,
      attachments,
    });
  },
  partnerReferrals() {
    return call<
      Array<{
        id: string;
        partnerId: string;
        partnerEmail: string;
        organizationName: string;
        referralCode: string;
        customerName: string;
        customerPhone: string;
        customerEmail: string;
        systemInterest: string;
        notes: string;
        dealAmount: number;
        commissionPercent: number;
        commissionAmount: number;
        status: 'Submitted' | 'Contacted' | 'Active Deal' | 'Paid Out' | 'Declined';
        createdAt: string;
        updatedAt: string;
      }>
    >('GET', '/site/partner-referrals');
  },
  updatePartnerReferral(
    id: string,
    payload: {
      dealAmount?: number;
      commissionPercent?: number;
      status?: 'Submitted' | 'Contacted' | 'Active Deal' | 'Paid Out' | 'Declined';
    },
  ) {
    return call('POST', `/site/partner-referrals/${id}/update`, payload);
  },
  partnerAccounts() {
    return call<
      Array<{
        id: string;
        organizationName: string;
        contactName: string;
        email: string;
        phone: string;
        partnerType: string;
        approved?: boolean;
        commissionPercent?: number;
        referralCode?: string;
        createdAt: string;
      }>
    >('GET', '/site/partner-accounts');
  },
  approvePartnerAccount(
    id: string,
    payload: { approved?: boolean; commissionPercent?: number },
  ) {
    return call('POST', `/site/partner-accounts/${id}/approve`, payload);
  },
  addNews(payload: {
    title: string;
    category: string;
    summary: string;
    image?: string;
    linkUrl?: string;
  }) {
    return action('/site/news', payload);
  },
  toggleNews(id: string) {
    return action(`/site/news/${id}/toggle`);
  },
  removeNews(id: string) {
    return action(`/site/news/${id}/remove`);
  },
  addJob(payload: {
    title: string;
    department: string;
    type: string;
    location: string;
    description: string;
  }) {
    return action('/site/jobs', payload);
  },
  toggleJob(id: string) {
    return action(`/site/jobs/${id}/toggle`);
  },
  removeJob(id: string) {
    return action(`/site/jobs/${id}/remove`);
  },

  addTeam(payload: {
    name: string;
    title: string;
    email: string;
    role: Role;
    username?: string;
    password?: string;
    reportsTo?: string;
    phone?: string;
    department?: string;
    bio?: string;
    photo?: string;
  }) {
    return action('/team', payload);
  },
  updateTeam(
    id: string,
    payload: {
      name: string;
      title: string;
      email: string;
      role: Role;
      username?: string;
      password?: string;
      reportsTo?: string;
      phone?: string;
      department?: string;
      bio?: string;
      photo?: string;
    },
  ) {
    return action(`/team/${id}/update`, payload);
  },
  removeTeam(id: string) {
    return action(`/team/${id}/remove`);
  },
  toggleTeamWebsite(id: string) {
    return action(`/team/${id}/website`);
  },

  updatePipeline(
    kind: string,
    id: number,
    patch: { status?: string; owner?: string },
  ) {
    return action(`/pipelines/${kind}/${id}/update`, patch);
  },
  addNote(kind: string, id: number, text: string) {
    return action(`/pipelines/${kind}/${id}/notes`, { text });
  },
  convertRequest(id: number) {
    return action(`/pipelines/req/${id}/convert`);
  },

  addCustomer(payload: { name: string; sector: string; contact: string }) {
    return action('/customers', payload);
  },
  toggleCustomerWebsite(id: string) {
    return action(`/customers/${id}/website`);
  },
  removeCustomer(id: string) {
    return action(`/customers/${id}/remove`);
  },

  addProject(payload: {
    name: string;
    customer: string;
    owner: string;
    due: string;
    budget: number;
    stage?: string;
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
    checklist?: { label: string; checked: boolean }[];
  }) {
    return action('/projects', payload);
  },
  updateProject(
    id: number,
    payload: {
      name?: string;
      customer?: string;
      owner?: string;
      due?: string;
      budget?: number;
      stage?: string;
      progress?: number;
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
      checklist?: { label: string; checked: boolean }[];
    },
  ) {
    return call<PortalState>('PATCH', `/projects/${id}`, payload);
  },
  moveProject(id: number, direction: 1 | -1) {
    return action(`/projects/${id}/move`, { direction });
  },

  addInvoice(payload: {
    customer: string;
    description: string;
    amount: number;
    due: string;
  }) {
    return action('/invoices', payload);
  },
  updateInvoice(
    id: number,
    payload: {
      customer: string;
      description: string;
      amount: number;
      due: string;
    },
  ) {
    return action(`/invoices/${id}/update`, payload);
  },
  payInvoice(id: number) {
    return action(`/invoices/${id}/pay`);
  },
  remindInvoice(id: number) {
    return action(`/invoices/${id}/remind`);
  },
  addPersonalNote(payload: {
    title: string;
    content?: string;
    planType?: 'Daily' | 'Weekly' | 'Team Activity' | 'Idea / Memo' | 'Reading & Books';
    source?: string;
    keyTakeaway?: string;
    visibility?: 'private' | 'shared' | 'team';
    mentions?: string[];
    comments?: {
      id: string;
      authorName: string;
      authorEmail: string;
      text: string;
      createdAt: string;
    }[];
    targetDate?: string;
    priority?: 'Normal' | 'High' | 'Urgent';
    color?: 'blue' | 'amber' | 'emerald' | 'purple';
    tasks?: { label: string; done: boolean }[];
    pinned?: boolean;
  }) {
    return action('/notebook', payload);
  },
  updatePersonalNote(
    id: string,
    payload: {
      title: string;
      content?: string;
      planType?: 'Daily' | 'Weekly' | 'Team Activity' | 'Idea / Memo' | 'Reading & Books';
      source?: string;
      keyTakeaway?: string;
      visibility?: 'private' | 'shared' | 'team';
      mentions?: string[];
      comments?: {
        id: string;
        authorName: string;
        authorEmail: string;
        text: string;
        createdAt: string;
      }[];
      targetDate?: string;
      priority?: 'Normal' | 'High' | 'Urgent';
      color?: 'blue' | 'amber' | 'emerald' | 'purple';
      tasks?: { label: string; done: boolean }[];
      pinned?: boolean;
    },
  ) {
    return call<PortalState>('PATCH', `/notebook/${id}`, payload);
  },
  removePersonalNote(id: string) {
    return action(`/notebook/${id}/remove`);
  },
  addExampleNotes() {
    return action('/notebook/examples');
  },
};
