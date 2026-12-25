'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { Icon } from '@/components/ui/Icon';
import {
  createPartnerReferral,
  getPartnerReferrals,
  getPartnerWorkspace,
  partnerSignIn,
  partnerSignUp,
  sendPartnerProposalMessage,
  submitPartnerProposal,
  updatePartnerProposal,
  type PartnerProfile,
  type PartnerProposal,
  type PartnerProposalAttachment,
  type PartnerReferralsResponse,
} from '@/lib/api';

const TOKEN_STORAGE_KEY = 'hibret_partner_token';
const MAX_FILES = 6;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type PartnerView =
  | 'dash'
  | 'compose'
  | 'proposals'
  | 'chat'
  | 'files'
  | 'promoter';

const PARTNER_TYPES = [
  'Technology & Cloud',
  'Payment & Fintech',
  'Logistics & Cargo',
  'Retail & E-commerce',
  'Enterprise & ERP',
  'Investment / Joint Venture',
];

const PROPOSAL_CATEGORIES = [
  'Technology Integration',
  'Inventory & ERP Collaboration',
  'Cargo & Logistics Partnership',
  'E-commerce & Web Platform',
  'Reseller / Distribution',
  'New Product Idea / Joint Venture',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function PartnerDashboardApp({
  initialMode = 'signin',
}: {
  initialMode?: 'signup' | 'signin';
}) {
  const [status, setStatus] = useState<'loading' | 'out' | 'in'>('loading');
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>(initialMode);
  const [view, setView] = useState<PartnerView>('dash');

  const [token, setToken] = useState('');
  const [partner, setPartner] = useState<PartnerProfile | null>(null);
  const [proposals, setProposals] = useState<PartnerProposal[]>([]);

  // Sign Up
  const [organizationName, setOrganizationName] = useState('');
  const [contactName, setContactName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [partnerType, setPartnerType] = useState(PARTNER_TYPES[0]);
  const [signUpPassword, setSignUpPassword] = useState('');

  // Sign In (pre-filled with default example partner credentials)
  const [signInEmail, setSignInEmail] = useState('promoter1@hibret.demo');
  const [signInPassword, setSignInPassword] = useState('demo123');

  // Proposal form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(PROPOSAL_CATEGORIES[0]);
  const [timeline, setTimeline] = useState('');
  const [summary, setSummary] = useState('');
  const [attachments, setAttachments] = useState<PartnerProposalAttachment[]>(
    [],
  );
  const [dragOver, setDragOver] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit proposal state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState(PROPOSAL_CATEGORIES[0]);
  const [editTimeline, setEditTimeline] = useState('');
  const [editSummary, setEditSummary] = useState('');

  // Chat drafts & attachments
  const [chatDrafts, setChatDrafts] = useState<Record<string, string>>({});
  const [chatFiles, setChatFiles] = useState<
    Record<string, PartnerProposalAttachment[]>
  >({});
  const [sendingChatId, setSendingChatId] = useState<string | null>(null);

  // Promoter & Commission state
  const [referralsData, setReferralsData] =
    useState<PartnerReferralsResponse | null>(null);
  const [refCustomerName, setRefCustomerName] = useState('');
  const [refCustomerPhone, setRefCustomerPhone] = useState('');
  const [refCustomerEmail, setRefCustomerEmail] = useState('');
  const [refSystem, setRefSystem] = useState('Different Inventory Systems');
  const [refDealAmount, setRefDealAmount] = useState('');
  const [refNotes, setRefNotes] = useState('');
  const [savingReferral, setSavingReferral] = useState(false);
  const [referralModalOpen, setReferralModalOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!saved) {
      setStatus('out');
      return;
    }
    getPartnerWorkspace(saved)
      .then((data) => {
        setToken(saved);
        setPartner(data.partner);
        setProposals(data.proposals);
        setStatus('in');
        getPartnerReferrals(saved).then(setReferralsData).catch(() => {});
      })
      .catch(() => {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        setStatus('out');
      });
  }, []);

  useEffect(() => {
    if (status !== 'in' || !token) return;
    const timer = window.setInterval(() => {
      getPartnerWorkspace(token)
        .then((data) => setProposals(data.proposals))
        .catch(() => {});
      getPartnerReferrals(token).then(setReferralsData).catch(() => {});
    }, 8000);
    return () => window.clearInterval(timer);
  }, [status, token]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  const refreshWorkspace = async (activeToken: string) => {
    try {
      const data = await getPartnerWorkspace(activeToken);
      setPartner(data.partner);
      setProposals(data.proposals);
      showToast('Dashboard refreshed');
    } catch {
      // Ignore transient errors.
    }
  };

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await partnerSignUp({
        organizationName,
        contactName,
        email: signUpEmail,
        phone,
        partnerType,
        password: signUpPassword,
      });
      window.localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setToken(res.token);
      setPartner(res.partner);
      setProposals([]);
      setView('compose');
      setStatus('in');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create account.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await partnerSignIn({
        email: signInEmail,
        password: signInPassword,
      });
      window.localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setToken(res.token);
      setPartner(res.partner);
      const ws = await getPartnerWorkspace(res.token);
      setProposals(ws.proposals);
      setView('dash');
      setStatus('in');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const signOut = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setPartner(null);
    setProposals([]);
    setStatus('out');
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError('');
    const incoming = Array.from(fileList);
    if (attachments.length + incoming.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files per proposal.`);
      return;
    }
    const next: PartnerProposalAttachment[] = [];
    for (const file of incoming) {
      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 5 MB per-file limit.`);
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      next.push({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl,
      });
    }
    setAttachments((prev) => [...prev, ...next]);
  };

  const onFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(event.target.files);
    event.target.value = '';
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    void handleFiles(event.dataTransfer.files);
  };

  const startEditProposal = (item: PartnerProposal) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditTimeline(item.timeline);
    setEditSummary(item.summary);
  };

  const handleEditProposalSave = async (event: FormEvent, id: string) => {
    event.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      const updated = await updatePartnerProposal(token, id, {
        title: editTitle,
        category: editCategory,
        timeline: editTimeline,
        summary: editSummary,
      });
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setEditingId(null);
      showToast('Proposal updated');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update proposal.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttachChatFiles = async (
    id: string,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const list = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (list.length === 0) return;

    const current = chatFiles[id] ?? [];
    if (current.length + list.length > 4) {
      showToast('Max 4 files per message');
      return;
    }

    const next: PartnerProposalAttachment[] = [];
    for (const file of list) {
      if (file.size > MAX_FILE_SIZE) {
        showToast(`${file.name} exceeds 5 MB`);
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      next.push({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl,
      });
    }
    setChatFiles((prev) => ({ ...prev, [id]: [...current, ...next] }));
  };

  const handleSendChat = async (id: string) => {
    const text = (chatDrafts[id] ?? '').trim();
    const files = chatFiles[id] ?? [];
    if (!token || (!text && files.length === 0)) return;
    setSendingChatId(id);
    try {
      const updated = await sendPartnerProposalMessage(token, id, text, files);
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setChatDrafts((prev) => ({ ...prev, [id]: '' }));
      setChatFiles((prev) => ({ ...prev, [id]: [] }));
    } catch {
      showToast('Could not send message');
    } finally {
      setSendingChatId(null);
    }
  };

  const handleProposalSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setError('');
    setSubmitting(true);
    try {
      const created = await submitPartnerProposal(token, {
        title,
        category,
        summary,
        timeline,
        attachments,
      });
      setProposals((prev) => [created, ...prev]);
      setTitle('');
      setTimeline('');
      setSummary('');
      setAttachments([]);
      showToast('Proposal submitted for review');
      setView('proposals');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not submit proposal.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f7fb] text-[0.95rem] font-semibold text-mute">
        Loading Partner Portal…
      </div>
    );
  }

  if (status === 'out' || !partner) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f7fb] p-4">
        <div className="w-full max-w-[540px] overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_24px_60px_rgba(14,26,48,0.1)]">
          <div className="border-b border-line bg-gradient-to-r from-[#2f5bff] via-[#1d4ed8] to-[#078930] px-7 py-6 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-[10px] bg-white font-extrabold text-brand">
                  H
                </span>
                <div>
                  <div className="text-[1.1rem] font-extrabold leading-tight">
                    Hibret Partner Portal
                  </div>
                  <div className="text-[0.8rem] text-white/85">
                    Sign in or create a partner account
                  </div>
                </div>
              </div>
              <Link
                href="/"
                className="rounded-xl bg-white/15 px-3 py-1.5 text-[0.82rem] font-bold text-white transition hover:bg-white/25"
              >
                Back to website
              </Link>
            </div>
          </div>

          <div className="p-6 sm:p-7">
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-[#f8faff] p-1.5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[0.9rem] font-bold transition ${
                  authMode === 'signin'
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-mute hover:text-ink'
                }`}
              >
                <Icon name="LogIn" className="size-4" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[0.9rem] font-bold transition ${
                  authMode === 'signup'
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-mute hover:text-ink'
                }`}
              >
                <Icon name="UserPlus" className="size-4" />
                Sign Up
              </button>
            </div>

            {error ? (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.88rem] font-semibold text-red-700">
                {error}
              </div>
            ) : null}

            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="grid gap-4">
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Partner Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="partner@company.com"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-teal w-full justify-center py-3 text-[0.95rem]"
                >
                  {submitting ? 'Signing in…' : 'Sign In to Partner Portal'}
                </button>

                <div className="rounded-xl border border-line bg-[#f8faff] p-3">
                  <p className="mb-2 text-[0.76rem] font-extrabold uppercase tracking-wider text-mute">
                    Default Demo Partner Accounts (Password: demo123)
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[
                      {
                        name: 'Abay Tech Solutions',
                        email: 'promoter1@hibret.demo',
                        tag: '10%–12% Commission',
                      },
                      {
                        name: 'Ethio Digital Promoters',
                        email: 'promoter2@hibret.demo',
                        tag: '15% Commission',
                      },
                    ].map((demo) => (
                      <button
                        key={demo.email}
                        type="button"
                        onClick={() => {
                          setSignInEmail(demo.email);
                          setSignInPassword('demo123');
                        }}
                        className="rounded-lg border border-line bg-white px-3 py-2 text-left transition hover:border-brand"
                      >
                        <b className="block text-[0.8rem] text-ink">
                          {demo.name}
                        </b>
                        <span className="block text-[0.72rem] text-brand">
                          {demo.email}
                        </span>
                        <span className="block text-[0.7rem] text-mute">
                          {demo.tag}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handleSignUp}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Abyssinia Logistics"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Abebe Kebede"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="partner@company.com"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+251 9XX XXX XXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Partnership Focus *
                  </label>
                  <select
                    value={partnerType}
                    onChange={(e) => setPartnerType(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  >
                    {PARTNER_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Password (min 6) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Create a password"
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-teal w-full justify-center py-3 text-[0.95rem]"
                  >
                    {submitting
                      ? 'Creating account…'
                      : 'Create Partner Account'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const approved = proposals.filter((p) => p.status === 'Approved');
  const underReview = proposals.filter((p) => p.status === 'Under Review');
  const changesReq = proposals.filter((p) => p.status === 'Changes Requested');
  const allFiles = proposals.flatMap((p) =>
    p.attachments.map((att) => ({ ...att, proposalTitle: p.title })),
  );
  const isApprovedPartner = approved.length > 0;

  const totalProposals = Math.max(1, proposals.length);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const pieData = [
    { label: 'Approved', count: approved.length, color: '#078930' },
    { label: 'Under Review', count: underReview.length, color: '#2f5bff' },
    { label: 'Changes Req.', count: changesReq.length, color: '#dc2626' },
  ];
  let offsetAcc = 0;
  const pieArcs = pieData.map((item) => {
    const ratio = proposals.length > 0 ? item.count / totalProposals : 0;
    const len = ratio * circumference;
    const off = -offsetAcc * circumference;
    offsetAcc += ratio;
    return { ...item, len, off, pct: Math.round(ratio * 100) };
  });

  const NAV_ITEMS: {
    key: PartnerView;
    label: string;
    icon: string;
    badge?: number;
  }[] = [
    { key: 'dash', label: 'Dashboard', icon: 'ChartColumn' },
    { key: 'compose', label: 'Send Proposal', icon: 'Upload' },
    {
      key: 'proposals',
      label: 'My Proposals',
      icon: 'FileText',
      badge: proposals.length,
    },
    {
      key: 'chat',
      label: 'Partner Chat',
      icon: 'MessageCircle',
      badge: approved.reduce(
        (sum, p) => sum + (p.messages?.length ?? 0),
        0,
      ),
    },
    {
      key: 'files',
      label: 'Shared Files',
      icon: 'Paperclip',
      badge: allFiles.length,
    },
    {
      key: 'promoter',
      label: 'Promoter & Commission',
      icon: 'Sparkles',
      badge: referralsData?.summary.totalReferred ?? 0,
    },
  ];

  const currentLabel =
    NAV_ITEMS.find((item) => item.key === view)?.label ?? 'Dashboard';

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#f5f7fb] min-[861px]:grid-cols-[260px_minmax(0,1fr)]">
      {/* Left Sidebar (matching Staff Portal) */}
      <aside className="flex flex-col border-b border-line bg-white px-4 py-4 min-[861px]:sticky min-[861px]:top-0 min-[861px]:h-screen min-[861px]:border-b-0 min-[861px]:border-r min-[861px]:py-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-brand text-[1.05rem] font-extrabold text-white">
              H
            </span>
            <span>
              <b className="block text-[1.1rem] leading-none text-ink">Hibret</b>
              <small className="text-[0.74rem] font-semibold text-brand">
                Partner Portal
              </small>
            </span>
          </Link>
        </div>

        <p className="mb-2 hidden px-2 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-mute min-[861px]:block">
          Partner Workspace
        </p>

        <nav className="flex gap-1.5 overflow-x-auto min-[861px]:flex-col min-[861px]:overflow-visible">
          {NAV_ITEMS.map((item) => {
            const active = view === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setView(item.key)}
                className={`flex shrink-0 items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 text-left text-[0.92rem] font-bold transition min-[861px]:w-full min-[861px]:border-l-[3px] ${
                  active
                    ? 'bg-[#eef2ff] text-brand min-[861px]:border-brand'
                    : 'text-mute hover:bg-[#f4f7ff] hover:text-brand min-[861px]:border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon name={item.icon} className="size-4" />
                  <span>{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="rounded-full bg-brand px-1.5 py-0.5 text-[0.7rem] font-extrabold leading-none text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}

          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[0.92rem] font-bold text-mute transition hover:bg-[#f4f7ff] hover:text-brand"
          >
            <Icon name="Globe" className="size-4" />
            <span>Back to Website</span>
          </Link>
        </nav>

        <div className="mt-auto hidden border-t border-line pt-4 min-[861px]:block">
          <div className="mb-3 flex items-center gap-2.5 px-2">
            <span className="grid size-10 flex-none place-items-center rounded-full bg-brand text-[0.84rem] font-extrabold text-white">
              {initials(partner.organizationName)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-[0.9rem] font-extrabold text-ink">
                {partner.organizationName}
              </div>
              <div className="truncate text-[0.76rem] text-mute">
                {partner.contactName} · {partner.partnerType}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand/35 px-4 py-2 text-[0.88rem] font-bold text-brand transition hover:bg-[#eef2ff]"
          >
            <Icon name="LogOut" className="size-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Full-Screen Content */}
      <main className="min-w-0 px-5 py-6 sm:px-8 sm:py-7">
        {/* Top Breadcrumb Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.88rem] text-mute">
            Partner portal <span className="mx-1.5 text-line">/</span>
            <b className="text-ink">{currentLabel}</b>
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refreshWorkspace(token)}
              className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[0.8rem] font-bold text-ink transition hover:border-brand hover:text-brand"
            >
              Refresh status
            </button>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.8rem] font-bold ${
                isApprovedPartner
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-brand/20 bg-white text-brand'
              }`}
            >
              <span
                className={`size-2 rounded-full ${
                  isApprovedPartner ? 'bg-emerald-600' : 'bg-brand'
                }`}
              />
              {isApprovedPartner ? 'Approved Partner' : 'Under Review'}
            </span>
          </div>
        </div>

        {/* VIEW 1: DASHBOARD */}
        {view === 'dash' && (
          <div className="grid gap-5">
            <div>
              <h1 className="text-[1.75rem] font-extrabold text-ink">
                Good day, {partner.organizationName}
              </h1>
              <p className="mt-1 text-[0.95rem] text-mute">
                {partner.partnerType} · Signed in as {partner.contactName} (
                {partner.email})
              </p>
            </div>

            {/* Status Banner */}
            <div
              className={`rounded-[18px] border p-6 ${
                isApprovedPartner
                  ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-[#eef2ff]'
                  : 'border-line bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.76rem] font-extrabold ${
                      isApprovedPartner
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#eef2ff] text-brand'
                    }`}
                  >
                    <Icon
                      name={isApprovedPartner ? 'CheckCircle2' : 'Sparkles'}
                      className="size-3.5"
                    />
                    {isApprovedPartner
                      ? 'Approved Partner Workspace'
                      : 'Proposal Review Status'}
                  </span>
                  <h2 className="mt-2 text-[1.2rem] font-extrabold text-ink">
                    {isApprovedPartner
                      ? 'Your partnership proposal is approved and active'
                      : proposals.length > 0
                        ? 'Your proposal is being reviewed by our team'
                        : 'Submit your first proposal to start collaborating'}
                  </h2>
                  <p className="mt-1 max-w-[65ch] text-[0.92rem] text-mute">
                    {isApprovedPartner
                      ? 'Track your partnership milestones, shared documents and next steps below.'
                      : 'Once approved in the Hibret Staff Portal, your active milestones and collaboration status appear here.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setView('compose')}
                    className="btn btn-teal px-4 py-2.5 text-[0.9rem]"
                  >
                    <Icon name="Upload" className="size-4" />
                    Send Proposal / Idea
                  </button>
                  <Link
                    href="/#contact"
                    className="rounded-xl border border-line bg-white px-4 py-2.5 text-[0.9rem] font-bold text-ink transition hover:border-brand hover:text-brand"
                  >
                    Contact Hibret Team
                  </Link>
                </div>
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-[16px] border border-line bg-white p-5">
                <span className="text-[0.82rem] font-bold text-mute">
                  Approved Proposals
                </span>
                <div className="mt-1 text-[2rem] font-extrabold text-emerald-600">
                  {approved.length}
                </div>
              </div>
              <div className="rounded-[16px] border border-line bg-white p-5">
                <span className="text-[0.82rem] font-bold text-mute">
                  Under Review
                </span>
                <div className="mt-1 text-[2rem] font-extrabold text-brand">
                  {underReview.length}
                </div>
              </div>
              <div className="rounded-[16px] border border-line bg-white p-5">
                <span className="text-[0.82rem] font-bold text-mute">
                  Total Proposals
                </span>
                <div className="mt-1 text-[2rem] font-extrabold text-ink">
                  {proposals.length}
                </div>
              </div>
              <div className="rounded-[16px] border border-line bg-white p-5">
                <span className="text-[0.82rem] font-bold text-mute">
                  Shared PDFs &amp; Images
                </span>
                <div className="mt-1 text-[2rem] font-extrabold text-ink">
                  {allFiles.length}
                </div>
              </div>
            </div>

            {/* Charts Row (Pie Chart + Bar Graph) */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Proposal Status Pie Chart */}
              <div className="rounded-[16px] border border-line bg-white p-6">
                <h3 className="text-[1.08rem] font-extrabold text-ink">
                  Proposal Status Breakdown
                </h3>
                <p className="text-[0.84rem] text-mute">
                  Live distribution of your submitted proposals
                </p>

                <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
                  <div className="relative flex-none">
                    <svg
                      width="148"
                      height="148"
                      viewBox="0 0 148 148"
                      className="-rotate-90"
                    >
                      <circle
                        cx="74"
                        cy="74"
                        r={radius}
                        fill="none"
                        stroke="#e8edf5"
                        strokeWidth="18"
                      />
                      {pieArcs.map((arc) =>
                        arc.count > 0 ? (
                          <circle
                            key={arc.label}
                            cx="74"
                            cy="74"
                            r={radius}
                            fill="none"
                            stroke={arc.color}
                            strokeWidth="18"
                            strokeDasharray={`${arc.len} ${circumference}`}
                            strokeDashoffset={arc.off}
                          />
                        ) : null,
                      )}
                    </svg>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[0.72rem] font-bold uppercase text-mute">
                        Total
                      </span>
                      <span className="text-[1.35rem] font-extrabold text-ink">
                        {proposals.length}
                      </span>
                    </div>
                  </div>

                  <div className="grid w-full flex-1 gap-2.5">
                    {pieArcs.map((arc) => (
                      <div
                        key={arc.label}
                        className="flex items-center justify-between rounded-xl border border-line bg-[#f8faff] px-3.5 py-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="size-3 rounded-full"
                            style={{ backgroundColor: arc.color }}
                          />
                          <span className="text-[0.88rem] font-bold text-ink">
                            {arc.label}
                          </span>
                        </div>
                        <span className="text-[0.88rem] font-extrabold text-ink">
                          {arc.count} ({arc.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Milestone & Activity Bar Graph */}
              <div className="rounded-[16px] border border-line bg-white p-6">
                <h3 className="text-[1.08rem] font-extrabold text-ink">
                  Partnership Activity Overview
                </h3>
                <p className="text-[0.84rem] text-mute">
                  Proposals, approvals and shared files
                </p>

                <div className="mt-5 flex h-[175px] items-end justify-around gap-4 rounded-2xl border border-line bg-[#f8faff] px-5 pb-3 pt-6">
                  {[
                    {
                      label: 'Submitted',
                      val: proposals.length,
                      color: '#2f5bff',
                    },
                    {
                      label: 'Approved',
                      val: approved.length,
                      color: '#078930',
                    },
                    {
                      label: 'In Review',
                      val: underReview.length,
                      color: '#7c3aed',
                    },
                    { label: 'Files', val: allFiles.length, color: '#0d9488' },
                  ].map((bar) => {
                    const maxVal = Math.max(
                      1,
                      proposals.length,
                      allFiles.length,
                    );
                    const pct = Math.max(
                      12,
                      Math.round((bar.val / maxVal) * 100),
                    );
                    return (
                      <div
                        key={bar.label}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <span className="text-[0.8rem] font-extrabold text-ink">
                          {bar.val}
                        </span>
                        <div className="flex h-[100px] w-full max-w-[44px] items-end">
                          <div
                            className="w-full rounded-t-[10px]"
                            style={{
                              height: `${pct}%`,
                              backgroundColor: bar.color,
                            }}
                          />
                        </div>
                        <span className="text-[0.76rem] font-bold text-mute">
                          {bar.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Approved Proposals Milestones */}
            {approved.length > 0 && (
              <div className="grid gap-4">
                <h2 className="text-[1.15rem] font-extrabold text-ink">
                  Active Approved Partnerships
                </h2>
                {approved.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-[18px] border border-emerald-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-[0.76rem] font-bold text-emerald-800">
                          Approved · {item.category}
                        </span>
                        <h3 className="mt-2 text-[1.15rem] font-extrabold text-ink">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-[0.84rem] font-semibold text-mute">
                        Timeline: {item.timeline}
                      </span>
                    </div>

                    {item.reviewNote ? (
                      <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-[0.88rem] font-semibold text-emerald-900">
                        {item.reviewNote}
                      </p>
                    ) : null}

                    <div className="mt-4">
                      <div className="mb-2 flex justify-between text-[0.8rem] font-bold text-mute">
                        <span className="text-emerald-700">
                          1. Proposal Approved ✓
                        </span>
                        <span className="text-brand">
                          2. Technical Kickoff &amp; Integration
                        </span>
                        <span>3. Live Partnership</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-line">
                        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-500 to-brand" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: SEND PROPOSAL */}
        {view === 'compose' && (
          <div className="max-w-[820px] rounded-[18px] border border-line bg-white p-6 sm:p-7">
            <h1 className="text-[1.45rem] font-extrabold text-ink">
              Send Proposal or Product Idea
            </h1>
            <p className="mt-1 text-[0.92rem] text-mute">
              Share your business proposal, technical concept, PDFs and images
              directly with our team.
            </p>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.88rem] font-semibold text-red-700">
                {error}
              </div>
            ) : null}

            <form
              onSubmit={handleProposalSubmit}
              className="mt-5 grid gap-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Proposal or Idea Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Regional Cargo Tracking Integration"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                    Partnership Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                  >
                    {PROPOSAL_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                  Target Timeline / Scope (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Q1 launch, 3-month pilot, or revenue share"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                  Proposal &amp; Idea Details *
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="Describe your proposal, business goals, technical idea, or how we can collaborate..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                  Attach Proposal PDF, Images, Mockups or Decks
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
                    dragOver
                      ? 'border-brand bg-[#eef2ff]'
                      : 'border-line bg-[#f8faff] hover:border-brand/60'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,image/*,.doc,.docx,.ppt,.pptx"
                    onChange={onFileInputChange}
                    className="hidden"
                  />
                  <div className="mx-auto mb-2 grid size-11 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Icon name="Upload" className="size-5" />
                  </div>
                  <p className="text-[0.92rem] font-bold text-ink">
                    Click to upload or drag &amp; drop files here
                  </p>
                  <p className="mt-1 text-[0.8rem] text-mute">
                    PDF, PNG, JPG, WebP, DOCX, PPTX (up to 6 files, 5 MB each)
                  </p>
                </div>

                {attachments.length > 0 && (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {attachments.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-line bg-[#f8faff] p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {file.mimeType.startsWith('image/') ? (
                            <img
                              src={file.dataUrl}
                              alt={file.name}
                              className="size-10 flex-none rounded-lg border border-line object-cover"
                            />
                          ) : (
                            <div className="grid size-10 flex-none place-items-center rounded-lg bg-[#eef2ff] text-brand">
                              <Icon name="FileText" className="size-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-[0.84rem] font-bold text-ink">
                              {file.name}
                            </p>
                            <p className="text-[0.76rem] text-mute">
                              {formatBytes(file.size)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAttachments((prev) =>
                              prev.filter((_, i) => i !== index),
                            )
                          }
                          className="rounded-lg p-1.5 text-mute hover:bg-red-50 hover:text-red-600"
                        >
                          <Icon name="Trash2" className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-teal w-full justify-center py-3 text-[0.95rem]"
              >
                <Icon name="Send" className="size-4" />
                {submitting ? 'Submitting…' : 'Submit Proposal & Attachments'}
              </button>
            </form>
          </div>
        )}

        {/* VIEW 3: MY PROPOSALS */}
        {view === 'proposals' && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-[1.45rem] font-extrabold text-ink">
                My Proposals ({proposals.length})
              </h1>
              <button
                type="button"
                onClick={() => setView('compose')}
                className="btn btn-teal px-4 py-2 text-[0.88rem]"
              >
                <Icon name="Upload" className="size-4" />
                New Proposal
              </button>
            </div>

            {proposals.length === 0 ? (
              <div className="rounded-[18px] border border-dashed border-line bg-white p-10 text-center">
                <p className="text-[1rem] font-bold text-ink">
                  No proposals submitted yet
                </p>
                <p className="mt-1 text-[0.88rem] text-mute">
                  Send your first proposal, PDF or concept image to get started.
                </p>
              </div>
            ) : (
              proposals.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="rounded-[18px] border border-line bg-white p-6"
                  >
                    {isEditing ? (
                      <form
                        onSubmit={(e) => void handleEditProposalSave(e, item.id)}
                        className="grid gap-3.5"
                      >
                        <div className="grid gap-3.5 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[0.82rem] font-bold text-ink">
                              Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="w-full rounded-xl border border-line bg-[#f8faff] px-3 py-2 text-[0.92rem] text-ink outline-none focus:border-brand focus:bg-white"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[0.82rem] font-bold text-ink">
                              Category *
                            </label>
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              className="w-full rounded-xl border border-line bg-[#f8faff] px-3 py-2 text-[0.92rem] text-ink outline-none focus:border-brand focus:bg-white"
                            >
                              {PROPOSAL_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.82rem] font-bold text-ink">
                            Timeline
                          </label>
                          <input
                            type="text"
                            value={editTimeline}
                            onChange={(e) => setEditTimeline(e.target.value)}
                            className="w-full rounded-xl border border-line bg-[#f8faff] px-3 py-2 text-[0.92rem] text-ink outline-none focus:border-brand focus:bg-white"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.82rem] font-bold text-ink">
                            Proposal Details *
                          </label>
                          <textarea
                            required
                            rows={4}
                            value={editSummary}
                            onChange={(e) => setEditSummary(e.target.value)}
                            className="w-full rounded-xl border border-line bg-[#f8faff] px-3 py-2 text-[0.92rem] text-ink outline-none focus:border-brand focus:bg-white"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="btn btn-teal px-4 py-2 text-[0.86rem]"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-xl border border-line bg-white px-4 py-2 text-[0.86rem] font-bold text-ink hover:border-brand"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-[#eef2ff] px-3 py-0.5 text-[0.76rem] font-bold text-brand">
                            {item.category}
                          </span>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-0.5 text-[0.76rem] font-bold ${
                                item.status === 'Approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.status === 'Changes Requested'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => startEditProposal(item)}
                              className="rounded-xl border border-line bg-[#f8faff] px-3 py-1 text-[0.8rem] font-bold text-ink transition hover:border-brand hover:text-brand"
                            >
                              Edit
                            </button>
                            {item.status === 'Approved' ? (
                              <button
                                type="button"
                                onClick={() => setView('chat')}
                                className="rounded-xl bg-brand/10 px-3 py-1 text-[0.8rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                              >
                                Chat
                              </button>
                            ) : null}
                          </div>
                        </div>
                        <h3 className="mt-2 text-[1.12rem] font-extrabold text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[0.82rem] text-mute">
                          Timeline: {item.timeline} · Submitted{' '}
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                        <p className="mt-3 whitespace-pre-line text-[0.92rem] text-ink">
                          {item.summary}
                        </p>
                        {item.reviewNote ? (
                          <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-[0.86rem] font-semibold text-emerald-900">
                            Hibret Review: {item.reviewNote}
                          </p>
                        ) : null}
                        {item.attachments.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {item.attachments.map((file, idx) => (
                              <a
                                key={`${file.name}-${idx}`}
                                href={file.dataUrl}
                                download={file.name}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-[#f8faff] px-3 py-1.5 text-[0.82rem] font-bold text-ink hover:border-brand hover:text-brand"
                              >
                                <Icon
                                  name={
                                    file.mimeType.startsWith('image/')
                                      ? 'Image'
                                      : 'Paperclip'
                                  }
                                  className="size-3.5 text-brand"
                                />
                                <span>{file.name}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* VIEW 4: PARTNER CHAT */}
        {view === 'chat' && (
          <div className="grid gap-4">
            <h1 className="text-[1.45rem] font-extrabold text-ink">
              Partner Chat with Hibret Team
            </h1>
            {approved.length === 0 ? (
              <div className="rounded-[18px] border border-dashed border-line bg-white p-10 text-center">
                <p className="text-[1rem] font-bold text-ink">
                  Chat unlocks after your proposal is approved
                </p>
                <p className="mt-1 text-[0.88rem] text-mute">
                  Once our team approves a proposal in the Staff Portal, you can
                  message our engineers and project leads directly here.
                </p>
              </div>
            ) : (
              approved.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-[20px] border border-line bg-[#efeae2] shadow-sm"
                >
                  {/* WhatsApp-style Messenger Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0f172a] px-5 py-3.5 text-white">
                    <div className="flex items-center gap-3">
                      <span className="relative grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#2f5bff] to-[#078930] text-[0.9rem] font-extrabold text-white">
                        H
                        <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#0f172a] bg-emerald-400" />
                      </span>
                      <div>
                        <div className="text-[0.98rem] font-extrabold leading-tight">
                          Hibret Team · {item.title}
                        </div>
                        <div className="text-[0.76rem] text-emerald-300">
                          Online · {item.category}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-[0.75rem] font-bold text-white/90">
                      {(item.messages ?? []).length} messages
                    </span>
                  </div>

                  {/* Messages Canvas */}
                  <div className="grid max-h-[380px] gap-2.5 overflow-y-auto p-5">
                    {(item.messages ?? []).length === 0 ? (
                      <div className="mx-auto my-6 rounded-xl bg-white/90 px-5 py-3 text-center text-[0.88rem] font-semibold text-mute shadow-2xs">
                        No messages yet. Say hello or share a photo / document
                        with Hibret!
                      </div>
                    ) : (
                      (item.messages ?? []).map((msg) => {
                        const isMine = msg.sender === 'partner';
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${
                              isMine ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div
                              className={`max-w-[78%] rounded-2xl px-4 py-2.5 shadow-xs ${
                                isMine
                                  ? 'rounded-br-xs bg-[#d9fdd3] text-[#111b21]'
                                  : 'rounded-bl-xs bg-white text-[#111b21]'
                              }`}
                            >
                              {!isMine ? (
                                <div className="mb-0.5 flex items-center gap-1.5 text-[0.74rem] font-extrabold text-brand">
                                  <span>{msg.senderName}</span>
                                  {msg.senderName === 'Hibret AI Assistant' ? (
                                    <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-brand">
                                      AI Agent
                                    </span>
                                  ) : null}
                                </div>
                              ) : null}

                              {(msg.attachments ?? []).length > 0 ? (
                                <div className="mb-2 grid gap-1.5">
                                  {(msg.attachments ?? []).map((att, aIdx) =>
                                    att.mimeType.startsWith('image/') ? (
                                      <a
                                        key={`${att.name}-${aIdx}`}
                                        href={att.dataUrl}
                                        download={att.name}
                                        className="block overflow-hidden rounded-xl border border-black/10"
                                      >
                                        <img
                                          src={att.dataUrl}
                                          alt={att.name}
                                          className="max-h-[220px] w-full object-cover"
                                        />
                                      </a>
                                    ) : (
                                      <a
                                        key={`${att.name}-${aIdx}`}
                                        href={att.dataUrl}
                                        download={att.name}
                                        className="flex items-center gap-2 rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-[0.82rem] font-bold text-[#111b21] hover:bg-black/10"
                                      >
                                        <Icon
                                          name="FileText"
                                          className="size-4 text-brand"
                                        />
                                        <span className="truncate">
                                          {att.name}
                                        </span>
                                      </a>
                                    ),
                                  )}
                                </div>
                              ) : null}

                              {msg.text ? (
                                <div className="whitespace-pre-line text-[0.92rem] leading-snug">
                                  {msg.text}
                                </div>
                              ) : null}

                              <div className="mt-1 flex items-center justify-end gap-1 text-[0.7rem] text-[#667781]">
                                <span>
                                  {new Date(msg.createdAt).toLocaleTimeString(
                                    [],
                                    { hour: '2-digit', minute: '2-digit' },
                                  )}
                                </span>
                                {isMine ? (
                                  <span className="font-bold text-[#53bdeb]">
                                    ✓✓
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Pending Attachments Preview */}
                  {(chatFiles[item.id] ?? []).length > 0 ? (
                    <div className="flex flex-wrap gap-2 border-t border-line bg-[#f0f2f5] px-4 py-2.5">
                      {(chatFiles[item.id] ?? []).map((att, fIdx) => (
                        <div
                          key={`${att.name}-${fIdx}`}
                          className="flex items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-1.5 text-[0.78rem] font-bold text-ink"
                        >
                          {att.mimeType.startsWith('image/') ? (
                            <img
                              src={att.dataUrl}
                              alt={att.name}
                              className="size-7 rounded object-cover"
                            />
                          ) : (
                            <Icon
                              name="FileText"
                              className="size-4 text-brand"
                            />
                          )}
                          <span className="max-w-[140px] truncate">
                            {att.name}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setChatFiles((prev) => ({
                                ...prev,
                                [item.id]: (prev[item.id] ?? []).filter(
                                  (_, idx) => idx !== fIdx,
                                ),
                              }))
                            }
                            className="text-red-600 hover:opacity-75"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Input Bar with Photo & Document Upload */}
                  <div className="flex items-center gap-2.5 border-t border-line bg-[#f0f2f5] px-4 py-3">
                    <label
                      htmlFor={`partner-chat-file-${item.id}`}
                      title="Attach photo or document"
                      className="grid size-10 flex-none cursor-pointer place-items-center rounded-full bg-white text-ink shadow-2xs transition hover:bg-[#eef2ff] hover:text-brand"
                    >
                      <Icon name="Paperclip" className="size-4" />
                    </label>
                    <input
                      id={`partner-chat-file-${item.id}`}
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xlsx"
                      hidden
                      onChange={(e) => void handleAttachChatFiles(item.id, e)}
                    />
                    <input
                      type="text"
                      placeholder="Type a message, or attach a photo / document..."
                      value={chatDrafts[item.id] ?? ''}
                      onChange={(e) =>
                        setChatDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleSendChat(item.id);
                        }
                      }}
                      className="flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-[0.92rem] text-ink outline-none focus:border-brand"
                    />
                    <button
                      type="button"
                      disabled={sendingChatId === item.id}
                      onClick={() => void handleSendChat(item.id)}
                      className="grid size-10 flex-none place-items-center rounded-full bg-[#00a884] text-white shadow-xs transition hover:bg-[#008f6f] disabled:opacity-50"
                      aria-label="Send message"
                    >
                      <Icon name="Send" className="size-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* VIEW 5: SHARED FILES */}
        {view === 'files' && (
          <div className="grid gap-4">
            <h1 className="text-[1.45rem] font-extrabold text-ink">
              Shared PDFs &amp; Images ({allFiles.length})
            </h1>
            {allFiles.length === 0 ? (
              <div className="rounded-[18px] border border-dashed border-line bg-white p-10 text-center">
                <p className="text-[0.95rem] font-bold text-ink">
                  No files uploaded yet
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {allFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="overflow-hidden rounded-[16px] border border-line bg-white"
                  >
                    {file.mimeType.startsWith('image/') ? (
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="h-[150px] w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-[150px] place-items-center bg-[#f4f7ff] text-brand">
                        <Icon name="FileText" className="size-10" />
                      </div>
                    )}
                    <div className="p-4">
                      <div className="truncate font-bold text-ink">
                        {file.name}
                      </div>
                      <div className="mt-0.5 truncate text-[0.78rem] text-mute">
                        {file.proposalTitle} · {formatBytes(file.size)}
                      </div>
                      <a
                        href={file.dataUrl}
                        download={file.name}
                        className="mt-3 inline-flex items-center gap-1.5 text-[0.84rem] font-bold text-brand hover:underline"
                      >
                        Download file
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 6: PROMOTER & COMMISSION */}
        {view === 'promoter' && (
          <div className="grid gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-line bg-white p-5">
              <div>
                <h1 className="text-[1.4rem] font-extrabold text-ink">
                  Partner Promoter &amp; Commission Program
                </h1>
                <p className="text-[0.88rem] text-mute">
                  Refer businesses to use Hibret systems and earn percentage
                  commissions ({referralsData?.defaultCommissionPercent ?? 10}%
                  default) on every closed deal.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2 rounded-xl border border-brand/30 bg-[#eef2ff] px-3.5 py-2">
                  <span className="text-[0.76rem] font-bold uppercase text-mute">
                    Your Code:
                  </span>
                  <b className="font-mono text-[0.95rem] text-brand">
                    {referralsData?.referralCode || 'HIB-PARTNER'}
                  </b>
                  <button
                    type="button"
                    onClick={() => {
                      if (!referralsData?.referralCode) return;
                      void navigator.clipboard?.writeText(
                        referralsData.referralCode,
                      );
                      showToast('Promoter code copied');
                    }}
                    className="rounded-lg bg-brand px-2.5 py-1 text-[0.74rem] font-bold text-white"
                  >
                    Copy
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setReferralModalOpen(true)}
                  className="rounded-xl bg-brand px-4 py-2.5 text-[0.86rem] font-bold text-white shadow-xs transition hover:opacity-95"
                >
                  + Refer a Customer
                </button>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-[16px] border border-line bg-white p-4">
                <span className="text-[0.74rem] font-bold uppercase text-mute">
                  Referred Customers
                </span>
                <b className="mt-1 block text-[1.6rem] font-extrabold text-ink">
                  {referralsData?.summary.totalReferred ?? 0}
                </b>
              </div>
              <div className="rounded-[16px] border border-line bg-white p-4">
                <span className="text-[0.74rem] font-bold uppercase text-mute">
                  Active / Closed Deals
                </span>
                <b className="mt-1 block text-[1.6rem] font-extrabold text-brand">
                  {referralsData?.summary.activeDeals ?? 0}
                </b>
              </div>
              <div className="rounded-[16px] border border-line bg-white p-4">
                <span className="text-[0.74rem] font-bold uppercase text-mute">
                  Total Commission Earned
                </span>
                <b className="mt-1 block text-[1.45rem] font-extrabold text-[#078930]">
                  {(
                    referralsData?.summary.totalEarnedEtb ?? 0
                  ).toLocaleString()}{' '}
                  ETB
                </b>
              </div>
              <div className="rounded-[16px] border border-line bg-white p-4">
                <span className="text-[0.74rem] font-bold uppercase text-mute">
                  Paid Out
                </span>
                <b className="mt-1 block text-[1.45rem] font-extrabold text-ink">
                  {(referralsData?.summary.paidOutEtb ?? 0).toLocaleString()}{' '}
                  ETB
                </b>
              </div>
            </div>

            {/* Referrals Table (Existing Data First) */}
            <div className="overflow-hidden rounded-[20px] border border-line bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#f8faff] px-5 py-3.5">
                <h3 className="text-[1rem] font-extrabold text-ink">
                  My Referred Customers ({referralsData?.referrals.length ?? 0})
                </h3>
                <button
                  type="button"
                  onClick={() => setReferralModalOpen(true)}
                  className="rounded-lg border border-brand/30 bg-white px-3 py-1.5 text-[0.8rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                >
                  + Add Referral
                </button>
              </div>
              {!referralsData || referralsData.referrals.length === 0 ? (
                <p className="p-6 text-center text-[0.88rem] text-mute">
                  No customers referred yet. Click <b>+ Refer a Customer</b> to
                  start earning commission!
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-[0.86rem]">
                    <thead>
                      <tr className="border-b border-line bg-[#f4f7fc] text-[0.74rem] font-extrabold uppercase text-mute">
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">System</th>
                        <th className="px-4 py-3">Deal Value</th>
                        <th className="px-4 py-3">Commission %</th>
                        <th className="px-4 py-3">Your Commission</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {referralsData.referrals.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3">
                            <b className="block text-ink">{r.customerName}</b>
                            <span className="text-[0.76rem] text-mute">
                              {r.customerPhone}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-ink">
                            {r.systemInterest}
                          </td>
                          <td className="px-4 py-3 font-semibold text-ink">
                            {r.dealAmount.toLocaleString()} ETB
                          </td>
                          <td className="px-4 py-3 font-bold text-brand">
                            {r.commissionPercent}%
                          </td>
                          <td className="px-4 py-3 font-extrabold text-[#078930]">
                            {r.commissionAmount.toLocaleString()} ETB
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-[#eef2ff] px-2.5 py-1 text-[0.75rem] font-bold text-brand">
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Hover Modal for Referring a Customer */}
            {referralModalOpen ? (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Refer a Customer"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setReferralModalOpen(false);
                }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1a30]/50 p-4 backdrop-blur-[2px]"
              >
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      !token ||
                      !refCustomerName.trim() ||
                      !refCustomerPhone.trim()
                    )
                      return;
                    setSavingReferral(true);
                    try {
                      await createPartnerReferral(token, {
                        customerName: refCustomerName.trim(),
                        customerPhone: refCustomerPhone.trim(),
                        customerEmail: refCustomerEmail.trim() || undefined,
                        systemInterest: refSystem,
                        estimatedDealAmount: Number(refDealAmount) || 0,
                        notes: refNotes.trim() || undefined,
                      });
                      const updated = await getPartnerReferrals(token);
                      setReferralsData(updated);
                      setRefCustomerName('');
                      setRefCustomerPhone('');
                      setRefCustomerEmail('');
                      setRefDealAmount('');
                      setRefNotes('');
                      setReferralModalOpen(false);
                      showToast(
                        'Customer referral submitted! Commission tracked.',
                      );
                    } catch (err) {
                      showToast(
                        err instanceof Error
                          ? err.message
                          : 'Could not submit referral',
                      );
                    } finally {
                      setSavingReferral(false);
                    }
                  }}
                  className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-[22px] border border-line bg-white p-6 shadow-[0_24px_70px_rgba(14,26,48,0.28)]"
                >
                  <div className="mb-4 flex items-start justify-between gap-3 border-b border-line pb-3">
                    <div>
                      <h2 className="text-[1.15rem] font-extrabold text-ink">
                        + Refer a Customer &amp; Earn Commission (%)
                      </h2>
                      <p className="text-[0.82rem] text-mute">
                        Register a new customer under your promoter code (
                        {referralsData?.referralCode || 'HIB-PARTNER'}).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReferralModalOpen(false)}
                      className="grid size-8 place-items-center rounded-full text-[1.15rem] font-bold text-mute hover:bg-[#f1f5ff] hover:text-ink"
                    >
                      ×
                    </button>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-bold text-ink">
                        Customer / Business Name *
                      </label>
                      <input
                        required
                        placeholder="e.g. Abyssinia Mart"
                        value={refCustomerName}
                        onChange={(e) => setRefCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-line px-3 py-2 text-[0.88rem]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-bold text-ink">
                        Customer Phone *
                      </label>
                      <input
                        required
                        placeholder="+251 9XX XXX XXX"
                        value={refCustomerPhone}
                        onChange={(e) => setRefCustomerPhone(e.target.value)}
                        className="w-full rounded-xl border border-line px-3 py-2 text-[0.88rem]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-bold text-ink">
                        Customer Email
                      </label>
                      <input
                        type="email"
                        placeholder="owner@business.com"
                        value={refCustomerEmail}
                        onChange={(e) => setRefCustomerEmail(e.target.value)}
                        className="w-full rounded-xl border border-line px-3 py-2 text-[0.88rem]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-bold text-ink">
                        System Needed *
                      </label>
                      <select
                        value={refSystem}
                        onChange={(e) => setRefSystem(e.target.value)}
                        className="w-full rounded-xl border border-line px-3 py-2 text-[0.88rem]"
                      >
                        <option>Different Inventory Systems</option>
                        <option>Cargo Management System</option>
                        <option>E-commerce Application</option>
                        <option>Web Development</option>
                        <option>Custom ERP &amp; Payment Integration</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-bold text-ink">
                        Estimated Deal Value (ETB)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="150000"
                        value={refDealAmount}
                        onChange={(e) => setRefDealAmount(e.target.value)}
                        className="w-full rounded-xl border border-line px-3 py-2 text-[0.88rem]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-bold text-ink">
                        Notes
                      </label>
                      <input
                        placeholder="Branch count, timeline, requirements..."
                        value={refNotes}
                        onChange={(e) => setRefNotes(e.target.value)}
                        className="w-full rounded-xl border border-line px-3 py-2 text-[0.88rem]"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="text-[0.82rem] font-semibold text-mute">
                      Estimated Commission (
                      {referralsData?.defaultCommissionPercent ?? 10}%):{' '}
                      <b className="text-[#078930]">
                        {Math.round(
                          ((Number(refDealAmount) || 0) *
                            (referralsData?.defaultCommissionPercent ?? 10)) /
                            100,
                        ).toLocaleString()}{' '}
                        ETB
                      </b>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReferralModalOpen(false)}
                        className="rounded-xl border border-line bg-white px-4 py-2 text-[0.86rem] font-bold text-ink"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingReferral}
                        className="rounded-xl bg-brand px-5 py-2 text-[0.86rem] font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
                      >
                        {savingReferral
                          ? 'Submitting...'
                          : 'Submit Customer Referral'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : null}
          </div>
        )}
      </main>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          onClick={() => setToast('')}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1a30]/35 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[360px] rounded-[24px] border border-line bg-white px-6 pb-6 pt-5 text-center shadow-[0_24px_60px_rgba(14,26,48,0.24)]"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2ff] px-2.5 py-1 text-[0.72rem] font-extrabold tracking-wide text-brand">
                <span className="grid size-4 place-items-center rounded-md bg-brand text-[0.65rem] font-black text-white">
                  H
                </span>
                Hibret Status
              </span>
              <button
                type="button"
                onClick={() => setToast('')}
                aria-label="Close status message"
                className="grid size-8 place-items-center rounded-full text-[1.15rem] font-bold text-mute transition hover:bg-[#f1f5ff] hover:text-ink"
              >
                ×
              </button>
            </div>

            <div className="relative mx-auto my-2 flex size-24 items-center justify-center">
              <div
                className={`grid size-20 place-items-center rounded-full p-2 ${
                  /wrong|error|failed|could not|exceeds|max/i.test(toast)
                    ? 'bg-rose-100'
                    : 'bg-emerald-100'
                }`}
              >
                <div
                  className={`grid size-full place-items-center rounded-full text-white shadow-md ${
                    /wrong|error|failed|could not|exceeds|max/i.test(toast)
                      ? 'bg-gradient-to-br from-rose-500 to-red-600'
                      : 'bg-gradient-to-br from-emerald-400 to-green-600'
                  }`}
                >
                  {/wrong|error|failed|could not|exceeds|max/i.test(toast) ? (
                    <span className="text-[2rem] font-black leading-none">!</span>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-9"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            </div>

            <h3 className="mt-2 font-display text-[1.45rem] font-extrabold tracking-tight text-ink">
              {/wrong|error|failed|could not|exceeds|max/i.test(toast)
                ? 'Action Needed'
                : 'Success!'}
            </h3>
            <p className="mt-1.5 text-[0.95rem] font-semibold leading-relaxed text-mute">
              {toast}
            </p>

            <div className="mt-3 flex justify-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.74rem] font-bold ${
                  /wrong|error|failed|could not|exceeds|max/i.test(toast)
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    /wrong|error|failed|could not|exceeds|max/i.test(toast)
                      ? 'bg-rose-500'
                      : 'bg-emerald-500'
                  }`}
                />
                {/wrong|error|failed|could not|exceeds|max/i.test(toast)
                  ? 'Status: Attention Required'
                  : 'Status: Completed Successfully'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setToast('')}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#2f5bff] to-[#4b74ff] px-5 py-2.5 text-[0.95rem] font-bold text-white shadow-[0_10px_22px_rgba(47,91,255,0.28)] transition hover:brightness-105 active:scale-[0.99]"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
