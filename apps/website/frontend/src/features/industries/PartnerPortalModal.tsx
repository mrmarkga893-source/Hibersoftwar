'use client';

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
  getPartnerWorkspace,
  partnerSignIn,
  partnerSignUp,
  submitPartnerProposal,
  type PartnerProfile,
  type PartnerProposal,
  type PartnerProposalAttachment,
} from '@/lib/api';

const TOKEN_STORAGE_KEY = 'hibret_partner_token';
const MAX_FILES = 6;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file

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

interface PartnerPortalModalProps {
  open: boolean;
  initialMode?: 'signup' | 'signin';
  onClose: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function PartnerPortalModal({
  open,
  initialMode = 'signup',
  onClose,
}: PartnerPortalModalProps) {
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>(initialMode);
  const [workspaceTab, setWorkspaceTab] = useState<
    'dashboard' | 'compose' | 'list'
  >('compose');

  const [token, setToken] = useState<string>('');
  const [partner, setPartner] = useState<PartnerProfile | null>(null);
  const [proposals, setProposals] = useState<PartnerProposal[]>([]);
  const [loadingSession, setLoadingSession] = useState(false);

  // Sign Up state
  const [organizationName, setOrganizationName] = useState('');
  const [contactName, setContactName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [partnerType, setPartnerType] = useState(PARTNER_TYPES[0]);
  const [signUpPassword, setSignUpPassword] = useState('');

  // Sign In state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Proposal state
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
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const saved = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!saved || partner) return;

    setLoadingSession(true);
    getPartnerWorkspace(saved)
      .then((data) => {
        setToken(saved);
        setPartner(data.partner);
        setProposals(data.proposals);
        if (data.proposals.some((p) => p.status === 'Approved')) {
          setWorkspaceTab('dashboard');
        }
      })
      .catch(() => {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      })
      .finally(() => setLoadingSession(false));
  }, [open, partner]);

  if (!open) return null;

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

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      const result = await partnerSignUp({
        organizationName,
        contactName,
        email: signUpEmail,
        phone,
        partnerType,
        password: signUpPassword,
      });
      window.localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setToken(result.token);
      setPartner(result.partner);
      setProposals([]);
      setWorkspaceTab('compose');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create partner account.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      const result = await partnerSignIn({
        email: signInEmail,
        password: signInPassword,
      });
      window.localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setToken(result.token);
      setPartner(result.partner);
      const workspace = await getPartnerWorkspace(result.token);
      setProposals(workspace.proposals);
      setWorkspaceTab(
        workspace.proposals.some((p) => p.status === 'Approved')
          ? 'dashboard'
          : 'compose',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProposalSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setError('');
    setSuccessMessage('');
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
      setSuccessMessage(
        'Your proposal and attachments have been received! Our team will review and contact you shortly.',
      );
      setWorkspaceTab('list');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not submit proposal.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const signOut = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setPartner(null);
    setProposals([]);
    setSuccessMessage('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Partner Portal"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-[780px] overflow-y-auto rounded-[24px] border border-line bg-white shadow-[0_28px_80px_rgba(18,24,42,0.28)]">
        {/* Top gradient banner */}
        <div className="flex items-start justify-between gap-4 border-b border-line bg-gradient-to-r from-[#2f5bff] via-[#1d4ed8] to-[#078930] px-7 py-6 text-white">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[0.76rem] font-bold tracking-wide text-white">
              <Icon name="Sparkles" className="size-3.5" />
              Hibret Partner Hub
            </span>
            <h2 className="text-[1.45rem] font-extrabold text-white">
              {partner
                ? `Welcome, ${partner.organizationName}`
                : 'Partner Sign Up & Proposal Portal'}
            </h2>
            <p className="mt-1 text-[0.9rem] text-white/85">
              {partner
                ? 'Submit your partnership proposal, product idea, PDFs and concept images directly to our team.'
                : 'Create a partner account or sign in to send your proposal, ideas, PDF documents and images.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close partner portal"
            onClick={onClose}
            className="grid size-9 flex-none place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <Icon name="X" className="size-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7">
          {loadingSession ? (
            <div className="py-12 text-center text-[0.95rem] font-semibold text-mute">
              Restoring your partner session…
            </div>
          ) : !partner ? (
            <>
              {/* Auth Tabs */}
              <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-[#f8faff] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[0.92rem] font-bold transition ${
                    authMode === 'signup'
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  <Icon name="UserPlus" className="size-4" />
                  Sign Up as Partner
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[0.92rem] font-bold transition ${
                    authMode === 'signin'
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  <Icon name="LogIn" className="size-4" />
                  Partner Sign In
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.9rem] font-semibold text-red-700">
                  {error}
                </div>
              )}

              {authMode === 'signup' ? (
                <form onSubmit={handleSignUp} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[0.84rem] font-bold text-ink">
                      Company / Organization Name *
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
                      Password (min 6 characters) *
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

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-teal w-full justify-center py-3 text-[0.98rem]"
                    >
                      <Icon name="UserPlus" className="size-4" />
                      {submitting
                        ? 'Creating partner account…'
                        : 'Create Partner Account & Send Proposal'}
                    </button>
                  </div>
                </form>
              ) : (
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
                    className="btn btn-teal mt-1 w-full justify-center py-3 text-[0.98rem]"
                  >
                    <Icon name="LogIn" className="size-4" />
                    {submitting ? 'Signing in…' : 'Sign In to Partner Hub'}
                  </button>
                </form>
              )}
            </>
          ) : (
            /* Signed-in Partner Workspace */
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-[#f8faff] px-4 py-3">
                <div className="flex flex-wrap items-center gap-2.5 text-[0.88rem]">
                  <span className="rounded-full bg-brand/10 px-3 py-1 font-bold text-brand">
                    {partner.partnerType}
                  </span>
                  <span className="font-semibold text-ink">
                    {partner.contactName}
                  </span>
                  <span className="text-mute">({partner.email})</span>
                </div>

                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-[0.82rem] font-bold text-ink transition hover:border-red-300 hover:text-red-600"
                >
                  <Icon name="LogOut" className="size-3.5" />
                  Sign Out
                </button>
              </div>

              <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-line bg-[#f8faff] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceTab('dashboard');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[0.86rem] font-bold transition ${
                    workspaceTab === 'dashboard'
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  <Icon name="ChartColumn" className="size-4" />
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceTab('compose');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[0.86rem] font-bold transition ${
                    workspaceTab === 'compose'
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  <Icon name="Upload" className="size-4" />
                  Send Proposal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceTab('list');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[0.86rem] font-bold transition ${
                    workspaceTab === 'list'
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  <Icon name="FileText" className="size-4" />
                  Proposals ({proposals.length})
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.9rem] font-semibold text-red-700">
                  {error}
                </div>
              )}

              {successMessage && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[0.9rem] font-semibold text-emerald-800">
                  <Icon
                    name="CheckCircle2"
                    className="mt-0.5 size-4 flex-none text-emerald-600"
                  />
                  <span>{successMessage}</span>
                </div>
              )}

              {workspaceTab === 'dashboard' ? (
                <div className="grid gap-5">
                  {(() => {
                    const approved = proposals.filter(
                      (p) => p.status === 'Approved',
                    );
                    const underReview = proposals.filter(
                      (p) => p.status === 'Under Review',
                    );
                    const totalFiles = proposals.reduce(
                      (sum, p) => sum + p.attachments.length,
                      0,
                    );
                    const isApproved = approved.length > 0;

                    return (
                      <>
                        <div
                          className={`rounded-2xl border p-5 ${
                            isApproved
                              ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-[#eef2ff]'
                              : 'border-brand/20 bg-[#f8faff]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.76rem] font-extrabold ${
                                  isApproved
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-brand/10 text-brand'
                                }`}
                              >
                                <Icon
                                  name={isApproved ? 'CheckCircle2' : 'Sparkles'}
                                  className="size-3.5"
                                />
                                {isApproved
                                  ? 'Approved Partner Workspace'
                                  : 'Awaiting Proposal Approval'}
                              </span>
                              <h3 className="mt-2 text-[1.15rem] font-extrabold text-ink">
                                {isApproved
                                  ? `Welcome to your Partner Dashboard, ${partner.organizationName}`
                                  : 'Your proposal is being reviewed by Hibret'}
                              </h3>
                              <p className="mt-1 text-[0.88rem] text-mute">
                                {isApproved
                                  ? 'Your partnership proposal has been approved. Track milestones, shared files and next steps below.'
                                  : 'Once our team approves your submitted proposal in the Staff Portal, your active partnership milestones appear here.'}
                              </p>
                            </div>
                            <a
                              href="#contact"
                              onClick={onClose}
                              className="btn btn-teal px-4 py-2 text-[0.86rem]"
                            >
                              Contact Hibret Team
                            </a>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <div className="rounded-2xl border border-line bg-white p-4">
                            <span className="text-[0.76rem] font-bold text-mute">
                              Approved
                            </span>
                            <div className="mt-1 text-[1.5rem] font-extrabold text-emerald-600">
                              {approved.length}
                            </div>
                          </div>
                          <div className="rounded-2xl border border-line bg-white p-4">
                            <span className="text-[0.76rem] font-bold text-mute">
                              Under Review
                            </span>
                            <div className="mt-1 text-[1.5rem] font-extrabold text-brand">
                              {underReview.length}
                            </div>
                          </div>
                          <div className="rounded-2xl border border-line bg-white p-4">
                            <span className="text-[0.76rem] font-bold text-mute">
                              Shared Files
                            </span>
                            <div className="mt-1 text-[1.5rem] font-extrabold text-ink">
                              {totalFiles}
                            </div>
                          </div>
                          <div className="rounded-2xl border border-line bg-white p-4">
                            <span className="text-[0.76rem] font-bold text-mute">
                              Status
                            </span>
                            <div className="mt-1 text-[1rem] font-extrabold text-ink">
                              {isApproved ? 'Active Partner' : 'In Review'}
                            </div>
                          </div>
                        </div>

                        {approved.length > 0 ? (
                          <div className="grid gap-3">
                            {approved.map((item) => (
                              <article
                                key={item.id}
                                className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[0.74rem] font-bold text-emerald-800">
                                      Approved · {item.category}
                                    </span>
                                    <h4 className="mt-1.5 text-[1.05rem] font-extrabold text-ink">
                                      {item.title}
                                    </h4>
                                  </div>
                                  <span className="text-[0.8rem] font-semibold text-mute">
                                    Timeline: {item.timeline}
                                  </span>
                                </div>

                                {item.reviewNote && (
                                  <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-[0.84rem] font-semibold text-emerald-900">
                                    {item.reviewNote}
                                  </p>
                                )}

                                {/* 3-Step Milestone Progress */}
                                <div className="mt-4">
                                  <div className="mb-2 flex justify-between text-[0.78rem] font-bold text-mute">
                                    <span className="text-emerald-700">
                                      1. Proposal Approved ✓
                                    </span>
                                    <span className="text-brand">
                                      2. Kickoff &amp; Integration
                                    </span>
                                    <span>3. Live Collaboration</span>
                                  </div>
                                  <div className="h-2 overflow-hidden rounded-full bg-line">
                                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-500 to-brand" />
                                  </div>
                                </div>

                                {item.attachments.length > 0 && (
                                  <div className="mt-4 flex flex-wrap gap-2">
                                    {item.attachments.map((file, idx) => (
                                      <a
                                        key={`${file.name}-${idx}`}
                                        href={file.dataUrl}
                                        download={file.name}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-[#f8faff] px-3 py-1 text-[0.78rem] font-bold text-ink hover:border-brand hover:text-brand"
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
                              </article>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-dashed border-line bg-[#f8faff] p-6 text-center">
                            <p className="text-[0.92rem] font-bold text-ink">
                              {proposals.length === 0
                                ? 'Send your first proposal to get started'
                                : 'Your proposal is currently under review'}
                            </p>
                            <button
                              type="button"
                              onClick={() => setWorkspaceTab('compose')}
                              className="btn btn-teal mt-3 px-4 py-2 text-[0.86rem]"
                            >
                              Send a Proposal / Idea
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              ) : workspaceTab === 'compose' ? (
                <form onSubmit={handleProposalSubmit} className="grid gap-4">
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
                      Your Proposal &amp; Idea Details *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Describe your proposal, business goals, technical idea, or how we can collaborate..."
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      className="w-full rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5 text-[0.94rem] text-ink outline-none focus:border-brand focus:bg-white"
                    />
                  </div>

                  {/* Drag & Drop File Upload */}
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
                      className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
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
                        Supports PDF, PNG, JPG, WebP, DOCX, PPTX (up to 6 files,
                        5 MB each)
                      </p>
                    </div>

                    {attachments.length > 0 && (
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {attachments.map((file, index) => {
                          const isImage = file.mimeType.startsWith('image/');
                          return (
                            <div
                              key={`${file.name}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-2.5"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {isImage ? (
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
                                aria-label={`Remove ${file.name}`}
                                onClick={() => removeAttachment(index)}
                                className="rounded-lg p-1.5 text-mute transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Icon name="Trash2" className="size-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-teal mt-1 w-full justify-center py-3 text-[0.98rem]"
                  >
                    <Icon name="Send" className="size-4" />
                    {submitting
                      ? 'Submitting proposal…'
                      : 'Submit Proposal & Attachments'}
                  </button>
                </form>
              ) : (
                <div className="grid gap-4">
                  {proposals.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-line bg-[#f8faff] p-8 text-center">
                      <p className="text-[0.95rem] font-bold text-ink">
                        No proposals submitted yet
                      </p>
                      <p className="mt-1 text-[0.86rem] text-mute">
                        Switch to &ldquo;Send Proposal / Idea&rdquo; to share
                        your concept, PDFs, or images with Hibret.
                      </p>
                    </div>
                  ) : (
                    proposals.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-line bg-[#f8faff] p-5"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[0.75rem] font-bold text-brand">
                            {item.category}
                          </span>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[0.75rem] font-bold text-emerald-800">
                            {item.status}
                          </span>
                        </div>
                        <h3 className="text-[1.08rem] font-extrabold text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[0.8rem] text-mute">
                          Timeline: {item.timeline} · Submitted{' '}
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                        <p className="mt-3 whitespace-pre-line text-[0.9rem] text-ink">
                          {item.summary}
                        </p>

                        {item.attachments.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {item.attachments.map((file, idx) => (
                              <a
                                key={`${file.name}-${idx}`}
                                href={file.dataUrl}
                                download={file.name}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-[0.8rem] font-bold text-ink transition hover:border-brand hover:text-brand"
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
                      </article>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
