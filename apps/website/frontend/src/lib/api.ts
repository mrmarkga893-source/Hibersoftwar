export function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  return (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(
    /\/$/,
    '',
  );
}

export interface SaveResult {
  id: string;
  createdAt: string;
  storage: 'supabase' | 'memory';
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${getApiUrl()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = 'The request could not be saved.';
      try {
        const data = (await response.json()) as { message?: string | string[] };
        if (Array.isArray(data.message)) message = data.message.join(', ');
        else if (data.message) message = data.message;
      } catch {
        // Keep the generic message when the API does not return JSON.
      }
      throw new Error(message);
    }

    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function savePlan(payload: {
  need: string;
  services: string[];
  similarWork: string[];
}): Promise<SaveResult> {
  return post<SaveResult>('/api/planner', payload);
}

export function saveMessage(payload: {
  kind: 'contact' | 'career' | 'learning';
  [key: string]: string;
}): Promise<SaveResult> {
  return post<SaveResult>('/api/messages', payload);
}

export function saveNotification(payload: {
  email: string;
  courses: string[];
}): Promise<SaveResult> {
  return post<SaveResult>('/api/notifications', payload);
}

export interface PartnerProfile {
  id: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  partnerType: string;
  createdAt: string;
}

export interface PartnerProposalAttachment {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

export interface ProposalMessage {
  id: string;
  sender: 'partner' | 'staff';
  senderName: string;
  text: string;
  attachments?: PartnerProposalAttachment[];
  createdAt: string;
}

export interface PartnerProposal {
  id: string;
  partnerId: string;
  organizationName: string;
  title: string;
  category: string;
  summary: string;
  timeline: string;
  attachments: PartnerProposalAttachment[];
  status: 'Under Review' | 'Approved' | 'Changes Requested';
  reviewNote?: string;
  approvedAt?: string | null;
  messages?: ProposalMessage[];
  createdAt: string;
}

export interface PartnerAuthResponse {
  token: string;
  partner: PartnerProfile;
}

async function requestWithAuth<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${getApiUrl()}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = 'The request could not be completed.';
      try {
        const data = (await response.json()) as { message?: string | string[] };
        if (Array.isArray(data.message)) message = data.message.join(', ');
        else if (data.message) message = data.message;
      } catch {
        // Keep generic message.
      }
      throw new Error(message);
    }

    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function partnerSignUp(payload: {
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  partnerType: string;
  password: string;
}): Promise<PartnerAuthResponse> {
  return post<PartnerAuthResponse>('/api/partners/signup', payload);
}

export function partnerSignIn(payload: {
  email: string;
  password: string;
}): Promise<PartnerAuthResponse> {
  return post<PartnerAuthResponse>('/api/partners/signin', payload);
}

export function getPartnerWorkspace(token: string): Promise<{
  partner: PartnerProfile;
  proposals: PartnerProposal[];
}> {
  return requestWithAuth('/api/partners/me', token, { method: 'GET' });
}

export function submitPartnerProposal(
  token: string,
  payload: {
    title: string;
    category: string;
    summary: string;
    timeline?: string;
    attachments: PartnerProposalAttachment[];
  },
): Promise<PartnerProposal> {
  return requestWithAuth('/api/partners/proposals', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePartnerProposal(
  token: string,
  id: string,
  payload: {
    title: string;
    category: string;
    summary: string;
    timeline?: string;
  },
): Promise<PartnerProposal> {
  return requestWithAuth(`/api/partners/proposals/${id}/update`, token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function sendPartnerProposalMessage(
  token: string,
  id: string,
  text: string,
  attachments: PartnerProposalAttachment[] = [],
): Promise<PartnerProposal> {
  return requestWithAuth(`/api/partners/proposals/${id}/messages`, token, {
    method: 'POST',
    body: JSON.stringify({ text, attachments }),
  });
}

export type ReferralStatus =
  | 'Submitted'
  | 'Contacted'
  | 'Active Deal'
  | 'Paid Out'
  | 'Declined';

export interface PartnerReferral {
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
  status: ReferralStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerReferralsResponse {
  referralCode: string;
  defaultCommissionPercent: number;
  summary: {
    totalReferred: number;
    activeDeals: number;
    totalEarnedEtb: number;
    paidOutEtb: number;
    pendingCommissionEtb: number;
  };
  referrals: PartnerReferral[];
}

export function getPartnerReferrals(
  token: string,
): Promise<PartnerReferralsResponse> {
  return requestWithAuth('/api/partners/referrals', token, { method: 'GET' });
}

export function createPartnerReferral(
  token: string,
  payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    systemInterest: string;
    estimatedDealAmount?: number;
    notes?: string;
  },
): Promise<PartnerReferral> {
  return requestWithAuth('/api/partners/referrals', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
