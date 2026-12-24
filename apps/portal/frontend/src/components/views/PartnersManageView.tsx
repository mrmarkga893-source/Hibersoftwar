'use client';

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { portalApi } from '@/lib/api';
import { initials } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass, chipClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

interface ChatAttachment {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

function readChatFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function PartnersManageView({ state, busy, run, toast }: ViewProps) {
  const { partners = [], customers } = state.data;

  const [proposals, setProposals] = useState<
    Awaited<ReturnType<typeof portalApi.getPartnerProposals>>
  >([]);
  const [accounts, setAccounts] = useState<
    Awaited<ReturnType<typeof portalApi.partnerAccounts>>
  >([]);
  const [accountCommissionDrafts, setAccountCommissionDrafts] = useState<
    Record<string, string>
  >({});
  const [referrals, setReferrals] = useState<
    Awaited<ReturnType<typeof portalApi.partnerReferrals>>
  >([]);
  const [refDrafts, setRefDrafts] = useState<
    Record<
      string,
      {
        dealAmount: string;
        commissionPercent: string;
        status: 'Submitted' | 'Contacted' | 'Active Deal' | 'Paid Out' | 'Declined';
      }
    >
  >({});
  const [loadingProposals, setLoadingProposals] = useState(false);
  const [viewingProposalId, setViewingProposalId] = useState<string | null>(
    null,
  );
  const [chatProposalId, setChatProposalId] = useState<string | null>(null);
  const [chatDrafts, setChatDrafts] = useState<Record<string, string>>({});
  const [chatFiles, setChatFiles] = useState<Record<string, ChatAttachment[]>>(
    {},
  );
  const [sendingChatId, setSendingChatId] = useState<string | null>(null);

  const [showAddPartner, setShowAddPartner] = useState(false);
  const [partnerName, setPartnerName] = useState('');
  const [partnerCategory, setPartnerCategory] = useState('Technology');
  const [partnerDesc, setPartnerDesc] = useState('');
  const [partnerIcon, setPartnerIcon] = useState('Building2');
  const [partnerHighlights, setPartnerHighlights] = useState('');

  // View & Edit partner card state
  const [viewingPartnerId, setViewingPartnerId] = useState<string | null>(null);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [editPartnerName, setEditPartnerName] = useState('');
  const [editPartnerCategory, setEditPartnerCategory] = useState('');
  const [editPartnerDesc, setEditPartnerDesc] = useState('');
  const [editPartnerIcon, setEditPartnerIcon] = useState('Building2');
  const [editPartnerHighlights, setEditPartnerHighlights] = useState('');

  const loadProposals = async () => {
    setLoadingProposals(true);
    try {
      const [list, refs, accts] = await Promise.all([
        portalApi.getPartnerProposals(),
        portalApi.partnerReferrals().catch(() => []),
        portalApi.partnerAccounts().catch(() => []),
      ]);
      setProposals(list);
      setReferrals(refs);
      setAccounts(accts);
    } catch {
      setProposals([]);
    } finally {
      setLoadingProposals(false);
    }
  };

  useEffect(() => {
    void loadProposals();
    const timer = window.setInterval(() => {
      portalApi
        .getPartnerProposals()
        .then(setProposals)
        .catch(() => {});
      portalApi
        .partnerReferrals()
        .then(setReferrals)
        .catch(() => {});
      portalApi
        .partnerAccounts()
        .then(setAccounts)
        .catch(() => {});
    }, 8000);
    return () => window.clearInterval(timer);
  }, []);

  const attachChatFiles = async (
    id: string,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const list = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (list.length === 0) return;

    const current = chatFiles[id] ?? [];
    if (current.length + list.length > 4) {
      toast('Max 4 files per message');
      return;
    }

    const next: ChatAttachment[] = [];
    for (const file of list) {
      if (file.size > 5 * 1024 * 1024) {
        toast(`${file.name} exceeds 5 MB`);
        return;
      }
      const dataUrl = await readChatFile(file);
      next.push({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl,
      });
    }
    setChatFiles((prev) => ({ ...prev, [id]: [...current, ...next] }));
  };

  const sendChat = async (id: string) => {
    const text = (chatDrafts[id] ?? '').trim();
    const files = chatFiles[id] ?? [];
    if (!text && files.length === 0) return;
    setSendingChatId(id);
    try {
      await portalApi.sendPartnerChatMessage(id, text, files);
      setChatDrafts((prev) => ({ ...prev, [id]: '' }));
      setChatFiles((prev) => ({ ...prev, [id]: [] }));
      await loadProposals();
    } catch {
      toast('Could not send message');
    } finally {
      setSendingChatId(null);
    }
  };

  const handleReview = async (
    id: string,
    status: 'Approved' | 'Changes Requested',
  ) => {
    try {
      await portalApi.reviewPartnerProposal(id, status);
      await loadProposals();
      toast(`Proposal ${status}`);
    } catch {
      toast('Could not update proposal status');
    }
  };

  const addPartner = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!partnerName.trim() || !partnerDesc.trim()) return;
    await run(
      () =>
        portalApi.addPartner({
          name: partnerName.trim(),
          category: partnerCategory.trim() || 'Partner',
          description: partnerDesc.trim(),
          icon: partnerIcon,
          highlightsText: partnerHighlights,
        }),
      'Partner added to website',
    );
    setPartnerName('');
    setPartnerDesc('');
    setPartnerHighlights('');
    setShowAddPartner(false);
  };

  const startEditPartner = (partner: (typeof partners)[number]) => {
    setViewingPartnerId(null);
    setEditingPartnerId(partner.id);
    setEditPartnerName(partner.name);
    setEditPartnerCategory(partner.category);
    setEditPartnerDesc(partner.description);
    setEditPartnerIcon(partner.icon);
    setEditPartnerHighlights(partner.highlights.join('\n'));
  };

  const saveEditPartner = async (
    event: FormEvent<HTMLFormElement>,
    id: string,
  ) => {
    event.preventDefault();
    if (!editPartnerName.trim() || !editPartnerDesc.trim()) return;
    await run(
      () =>
        portalApi.updatePartner(id, {
          name: editPartnerName.trim(),
          category: editPartnerCategory.trim() || 'Partner',
          description: editPartnerDesc.trim(),
          icon: editPartnerIcon,
          highlightsText: editPartnerHighlights,
        }),
      'Partner updated',
    );
    setEditingPartnerId(null);
  };

  const pendingCount = proposals.filter((p) => p.status === 'Under Review').length;
  const approvedCount = proposals.filter((p) => p.status === 'Approved').length;
  const livePartners = partners.filter((p) => p.website).length;
  const liveCustomers = customers.filter((c) => c.website).length;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">
            Manage Partners
          </h1>
          <p className="text-mute">
            Approve incoming partner proposals, unlock partner dashboards and
            manage partner cards shown on the public website.
          </p>
        </div>
        <button
          type="button"
          className={buttonClass('outline')}
          disabled={loadingProposals}
          onClick={() => void loadProposals()}
        >
          <Icon name="bell" />
          {loadingProposals ? 'Refreshing…' : 'Refresh Proposals'}
        </button>
      </div>

      {/* Overview KPIs */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={cardClass}>
          <small>Pending Proposals</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold text-brand">
            {pendingCount}
          </div>
        </div>
        <div className={cardClass}>
          <small>Approved Partners</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold text-ok-ink">
            {approvedCount}
          </div>
        </div>
        <div className={cardClass}>
          <small>Website Partner Cards</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold">
            {livePartners} / {partners.length}
          </div>
        </div>
        <div className={cardClass}>
          <small>Website Customers</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold">
            {liveCustomers} / {customers.length}
          </div>
        </div>
      </div>

      {/* Registered Partner Accounts (Approve & Set Commission %) */}
      <div className={`${cardClass} mb-4 overflow-hidden !p-0`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#f8faff] px-5 py-3.5">
          <div>
            <h3 className="font-display text-[1.05rem] font-bold text-ink">
              Registered Partner Accounts ({accounts.length})
            </h3>
            <p className="text-[0.8rem] text-mute">
              Approve new partners who signed up on the website and assign their
              promoter commission percentage (%).
            </p>
          </div>
          <span className={badgeClass('b')}>
            {accounts.filter((a) => !a.approved).length} pending approval
          </span>
        </div>
        {accounts.length === 0 ? (
          <p className="p-6 text-center text-[0.86rem] text-mute">
            No registered partner accounts yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-[0.85rem]">
              <thead>
                <tr className="border-b border-line bg-[#f4f7fc] text-[0.74rem] font-extrabold uppercase tracking-wider text-mute">
                  <th className="px-4 py-3">Partner / Company</th>
                  <th className="px-4 py-3">Contact &amp; Email</th>
                  <th className="px-4 py-3">Referral Code</th>
                  <th className="px-4 py-3">Commission %</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {accounts.map((acct) => {
                  const pct =
                    accountCommissionDrafts[acct.id] ??
                    String(acct.commissionPercent ?? 10);
                  return (
                    <tr key={acct.id} className="hover:bg-[#f8faff]">
                      <td className="px-4 py-3">
                        <b className="block text-ink">{acct.organizationName}</b>
                        <span className="text-[0.76rem] text-mute">
                          {acct.partnerType}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <b className="block text-ink">{acct.contactName}</b>
                        <span className="text-[0.76rem] text-mute">
                          {acct.email} · {acct.phone}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[0.8rem] font-bold text-brand">
                        {acct.referralCode || 'HIB-PARTNER'}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={pct}
                          onChange={(e) =>
                            setAccountCommissionDrafts((prev) => ({
                              ...prev,
                              [acct.id]: e.target.value,
                            }))
                          }
                          className="w-20 rounded-lg border border-line px-2 py-1 text-[0.82rem]"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className={badgeClass(acct.approved ? 'o' : 'w')}>
                          {acct.approved ? 'Approved' : 'Pending Approval'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              try {
                                await portalApi.approvePartnerAccount(acct.id, {
                                  approved: true,
                                  commissionPercent: Number(pct) || 10,
                                });
                                await loadProposals();
                                toast(
                                  `${acct.organizationName} approved (${Number(pct) || 10}% commission)`,
                                );
                              } catch (err) {
                                toast(
                                  err instanceof Error
                                    ? err.message
                                    : 'Could not approve partner',
                                );
                              }
                            }}
                            className={buttonClass('primary', { small: true })}
                          >
                            {acct.approved ? 'Update %' : 'Approve & Set %'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incoming Partner Proposals */}
      <div className={`${cardClass} mb-4`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="font-display text-[1.12rem] font-bold">
            Incoming Partner Proposals
          </h2>
          <span className={badgeClass(pendingCount > 0 ? 'w' : 'o')}>
            {pendingCount} pending review
          </span>
        </div>
        <p className="text-mute">
          Partners who sign up on the website submit their proposals, PDFs and
          images here. Approving unlocks their Partner Dashboard.
        </p>

        {proposals.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line bg-page p-5 text-center text-[0.9rem] text-mute">
            No partner proposals submitted yet.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-line">
            <table className="w-full border-collapse text-left text-[0.88rem]">
              <thead>
                <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <th className="px-4 py-3">Proposal</th>
                  <th className="px-4 py-3">Partner &amp; Contact</th>
                  <th className="px-4 py-3">Category &amp; Timeline</th>
                  <th className="px-4 py-3 text-center">Files</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {proposals.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-[#f8faff]"
                  >
                    <td className="px-3 py-3 text-center font-bold text-mute">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{item.title}</div>
                      <div className="max-w-[240px] truncate text-[0.8rem] text-mute">
                        {item.summary}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-bold text-ink">
                        {item.organizationName}
                      </div>
                      <div className="text-[0.8rem] text-mute">
                        {item.contactName} · {item.email}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-semibold text-ink">
                        {item.category}
                      </div>
                      <div className="text-[0.8rem] text-mute">
                        Timeline: {item.timeline}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-ink">
                      {item.attachments.length}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={badgeClass(
                          item.status === 'Approved'
                            ? 'o'
                            : item.status === 'Changes Requested'
                              ? 'x'
                              : 'w',
                        )}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          className={buttonClass('outline', { small: true })}
                          onClick={() => setViewingProposalId(item.id)}
                        >
                          <Icon name="eye" />
                          View
                        </button>
                        {item.status === 'Approved' ? (
                          <button
                            type="button"
                            className={buttonClass('primary', { small: true })}
                            onClick={() => setChatProposalId(item.id)}
                          >
                            <Icon name="message-square-plus" />
                            Chat ({(item.messages ?? []).length})
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className={buttonClass('primary', {
                                small: true,
                              })}
                              onClick={() =>
                                void handleReview(item.id, 'Approved')
                              }
                            >
                              <Icon name="check" />
                              Approve
                            </button>
                            <button
                              type="button"
                              className={buttonClass('outline', {
                                small: true,
                              })}
                              onClick={() =>
                                void handleReview(item.id, 'Changes Requested')
                              }
                            >
                              Changes
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Proposal Modal */}
      <PortalModal
        open={viewingProposalId !== null}
        title="Partner Proposal Details"
        onClose={() => setViewingProposalId(null)}
      >
        {(() => {
          const item = proposals.find((p) => p.id === viewingProposalId);
          if (!item) return null;
          return (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={badgeClass('b')}>{item.category}</span>
                <span
                  className={badgeClass(
                    item.status === 'Approved'
                      ? 'o'
                      : item.status === 'Changes Requested'
                        ? 'x'
                        : 'w',
                  )}
                >
                  {item.status}
                </span>
              </div>
              <div>
                <h3 className="text-[1.2rem] font-extrabold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1 text-[0.86rem] text-mute">
                  {item.organizationName} · {item.contactName} ({item.email}) ·
                  Timeline: {item.timeline}
                </p>
              </div>
              <p className="whitespace-pre-line rounded-xl border border-line bg-page p-4 text-[0.92rem] text-ink">
                {item.summary}
              </p>
              {item.attachments.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {item.attachments.map((att, idx) => (
                    <a
                      key={`${att.name}-${idx}`}
                      href={att.dataUrl}
                      download={att.name}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-page px-3 py-1.5 text-[0.82rem] font-bold text-brand hover:underline"
                    >
                      <Icon name="file-plus" />
                      {att.name}
                    </a>
                  ))}
                </div>
              ) : null}
              <div className="flex flex-wrap justify-end gap-2">
                {item.status !== 'Approved' ? (
                  <button
                    type="button"
                    className={buttonClass('primary')}
                    onClick={() => {
                      void handleReview(item.id, 'Approved');
                      setViewingProposalId(null);
                    }}
                  >
                    <Icon name="check" />
                    Approve Proposal
                  </button>
                ) : (
                  <button
                    type="button"
                    className={buttonClass('primary')}
                    onClick={() => {
                      setViewingProposalId(null);
                      setChatProposalId(item.id);
                    }}
                  >
                    <Icon name="message-square-plus" />
                    Open Chat ({(item.messages ?? []).length})
                  </button>
                )}
                <button
                  type="button"
                  className={buttonClass('outline')}
                  onClick={() => setViewingProposalId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          );
        })()}
      </PortalModal>

      {/* WhatsApp-Style Chat Modal */}
      <PortalModal
        open={chatProposalId !== null}
        title="Partner Chat"
        onClose={() => setChatProposalId(null)}
      >
        {(() => {
          const item = proposals.find((p) => p.id === chatProposalId);
          if (!item) return null;
          return (
            <div className="overflow-hidden rounded-2xl border border-line bg-[#efeae2]">
              <div className="flex items-center justify-between gap-3 bg-[#0f172a] px-4 py-3 text-white">
                <div className="flex items-center gap-2.5">
                  <span className="relative grid size-9 place-items-center rounded-full bg-brand text-[0.78rem] font-extrabold text-white">
                    {initials(item.organizationName)}
                    <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#0f172a] bg-emerald-400" />
                  </span>
                  <div>
                    <div className="text-[0.9rem] font-bold leading-tight">
                      {item.organizationName} · {item.title}
                    </div>
                    <div className="text-[0.72rem] text-emerald-300">
                      Online · {item.contactName}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[0.72rem] font-semibold text-white/90">
                  {(item.messages ?? []).length} messages
                </span>
              </div>

              <div className="grid max-h-[340px] gap-2 overflow-y-auto p-4">
                {(item.messages ?? []).length === 0 ? (
                  <div className="mx-auto my-4 rounded-xl bg-white/85 px-4 py-2 text-center text-[0.82rem] font-medium text-mute">
                    No messages yet. Say hello to start collaborating!
                  </div>
                ) : (
                  (item.messages ?? []).map((msg) => {
                    const isMine = msg.sender === 'staff';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isMine ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2 shadow-xs ${
                            isMine
                              ? 'rounded-br-xs bg-[#d9fdd3] text-[#111b21]'
                              : 'rounded-bl-xs bg-white text-[#111b21]'
                          }`}
                        >
                          {!isMine ||
                          msg.senderName === 'Hibret AI Assistant' ? (
                            <div className="mb-0.5 flex items-center gap-1.5 text-[0.72rem] font-extrabold text-brand">
                              <span>{msg.senderName}</span>
                              {msg.senderName === 'Hibret AI Assistant' ? (
                                <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[0.64rem] font-extrabold uppercase tracking-wide text-brand">
                                  AI Agent
                                </span>
                              ) : null}
                            </div>
                          ) : null}

                          {(msg.attachments ?? []).length > 0 ? (
                            <div className="mb-1.5 grid gap-1.5">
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
                                      className="max-h-[180px] w-full object-cover"
                                    />
                                  </a>
                                ) : (
                                  <a
                                    key={`${att.name}-${aIdx}`}
                                    href={att.dataUrl}
                                    download={att.name}
                                    className="flex items-center gap-2 rounded-xl border border-black/10 bg-black/5 px-2.5 py-2 text-[0.8rem] font-bold text-[#111b21] hover:bg-black/10"
                                  >
                                    <Icon name="file-plus" />
                                    <span className="truncate">{att.name}</span>
                                  </a>
                                ),
                              )}
                            </div>
                          ) : null}

                          {msg.text ? (
                            <div className="whitespace-pre-line text-[0.88rem] leading-snug">
                              {msg.text}
                            </div>
                          ) : null}

                          <div className="mt-1 flex items-center justify-end gap-1 text-[0.68rem] text-[#667781]">
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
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

              {(chatFiles[item.id] ?? []).length > 0 ? (
                <div className="flex flex-wrap gap-2 border-t border-line bg-[#f0f2f5] px-3 py-2">
                  {(chatFiles[item.id] ?? []).map((att, fIdx) => (
                    <div
                      key={`${att.name}-${fIdx}`}
                      className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-2 py-1 text-[0.76rem] font-bold"
                    >
                      {att.mimeType.startsWith('image/') ? (
                        <img
                          src={att.dataUrl}
                          alt={att.name}
                          className="size-6 rounded object-cover"
                        />
                      ) : (
                        <Icon name="file-plus" />
                      )}
                      <span className="max-w-[120px] truncate">{att.name}</span>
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
                        className="text-danger hover:opacity-75"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="flex items-center gap-2 border-t border-line bg-[#f0f2f5] px-3 py-2.5">
                <label
                  htmlFor={`staff-chat-file-${item.id}`}
                  title="Attach photo or document"
                  className="mt-0 grid size-9 flex-none cursor-pointer place-items-center rounded-full bg-white text-ink shadow-2xs transition hover:bg-tint hover:text-brand"
                >
                  <Icon name="image" />
                </label>
                <input
                  id={`staff-chat-file-${item.id}`}
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xlsx"
                  hidden
                  onChange={(e) => void attachChatFiles(item.id, e)}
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
                      void sendChat(item.id);
                    }
                  }}
                  className="flex-1 rounded-full border-line bg-white px-4 py-2 text-[0.88rem]"
                />
                <button
                  type="button"
                  disabled={sendingChatId === item.id}
                  onClick={() => void sendChat(item.id)}
                  className="grid size-9 flex-none place-items-center rounded-full bg-[#00a884] text-white shadow-xs transition hover:bg-[#008f6f] disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Icon name="send" />
                </button>
              </div>
            </div>
          );
        })()}
      </PortalModal>

      {/* Website Partner Cards */}
      <div className={`${cardClass} mb-4`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[1.12rem] font-bold">
            Partner Cards Shown on Website
          </h2>
          <div className="flex items-center gap-2">
            <span className={badgeClass('b')}>{livePartners} live</span>
            <button
              type="button"
              className={buttonClass('primary', { small: true })}
              onClick={() => setShowAddPartner(true)}
            >
              <Icon name="plus" />
              Add Partner
            </button>
          </div>
        </div>

        <PortalModal
          open={viewingPartnerId !== null}
          title="Partner Card Preview"
          onClose={() => setViewingPartnerId(null)}
        >
          {(() => {
            const p = partners.find((item) => item.id === viewingPartnerId);
            if (!p) return null;
            return (
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={badgeClass('b')}>{p.category}</span>
                  <span className={badgeClass(p.website ? 'o' : 'w')}>
                    {p.website
                      ? 'Live on Public Website'
                      : 'Hidden from Website'}
                  </span>
                </div>
                <div>
                  <h3 className="text-[1.2rem] font-extrabold text-ink">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-[0.92rem] text-mute">
                    {p.description}
                  </p>
                </div>
                {p.highlights.length > 0 ? (
                  <ul className="grid gap-1.5 rounded-xl border border-line bg-page p-3.5">
                    {p.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2 text-[0.86rem] font-semibold text-ink"
                      >
                        <span className="size-1.5 rounded-full bg-brand" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className={buttonClass('outline')}
                    onClick={() => startEditPartner(p)}
                  >
                    <Icon name="pencil" />
                    Edit Partner
                  </button>
                  <button
                    type="button"
                    className={buttonClass('primary')}
                    onClick={() => setViewingPartnerId(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            );
          })()}
        </PortalModal>

        <PortalModal
          open={editingPartnerId !== null}
          title="Edit Partner Card"
          onClose={() => setEditingPartnerId(null)}
        >
          {editingPartnerId !== null ? (
            <form
              onSubmit={(e) => void saveEditPartner(e, editingPartnerId)}
              className="grid gap-3 sm:grid-cols-2"
            >
              <div>
                <label className="block text-[0.82rem] font-bold">
                  Partner name *
                </label>
                <input
                  required
                  value={editPartnerName}
                  onChange={(e) => setEditPartnerName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[0.82rem] font-bold">
                  Category *
                </label>
                <input
                  required
                  value={editPartnerCategory}
                  onChange={(e) => setEditPartnerCategory(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[0.82rem] font-bold">
                  Description *
                </label>
                <input
                  required
                  value={editPartnerDesc}
                  onChange={(e) => setEditPartnerDesc(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[0.82rem] font-bold">Icon</label>
                <select
                  value={editPartnerIcon}
                  onChange={(e) => setEditPartnerIcon(e.target.value)}
                >
                  <option value="Building2">Building</option>
                  <option value="Database">Database / Cloud</option>
                  <option value="CreditCard">CreditCard / Payments</option>
                  <option value="Truck">Truck / Logistics</option>
                  <option value="Store">Store / Retail</option>
                  <option value="Globe">Globe / Web</option>
                </select>
              </div>
              <div>
                <label className="block text-[0.82rem] font-bold">
                  Highlights (one per line)
                </label>
                <textarea
                  rows={2}
                  value={editPartnerHighlights}
                  onChange={(e) => setEditPartnerHighlights(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  className={buttonClass('outline')}
                  onClick={() => setEditingPartnerId(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={buttonClass('primary')}
                  disabled={busy}
                >
                  <Icon name="check" />
                  Save Changes
                </button>
              </div>
            </form>
          ) : null}
        </PortalModal>

        <PortalModal
          open={showAddPartner}
          title="Add Partner to Website"
          subtitle="Create a partner card shown in the Partners section."
          onClose={() => setShowAddPartner(false)}
        >
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={addPartner}>
          <div>
            <label htmlFor="mpName">Partner name *</label>
            <input
              id="mpName"
              required
              placeholder="e.g. EthioPay Gateway"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="mpCat">Category *</label>
            <input
              id="mpCat"
              required
              placeholder="e.g. Payments, Logistics, Technology"
              value={partnerCategory}
              onChange={(e) => setPartnerCategory(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mpDesc">Description *</label>
            <input
              id="mpDesc"
              required
              placeholder="How we collaborate together..."
              value={partnerDesc}
              onChange={(e) => setPartnerDesc(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="mpIcon">Icon</label>
            <select
              id="mpIcon"
              value={partnerIcon}
              onChange={(e) => setPartnerIcon(e.target.value)}
            >
              <option value="Building2">Building</option>
              <option value="Database">Database / Cloud</option>
              <option value="CreditCard">CreditCard / Payments</option>
              <option value="Truck">Truck / Logistics</option>
              <option value="Store">Store / Retail</option>
              <option value="Globe">Globe / Web</option>
            </select>
          </div>
          <div>
            <label htmlFor="mpHighlights">Highlights (one per line)</label>
            <input
              id="mpHighlights"
              placeholder="e.g. Instant payment sync"
              value={partnerHighlights}
              onChange={(e) => setPartnerHighlights(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              className={buttonClass('outline')}
              onClick={() => setShowAddPartner(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={buttonClass('primary')}
              disabled={busy}
            >
              <Icon name="plus" />
              Add partner to website
            </button>
          </div>
        </form>
        </PortalModal>

        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                <th className="w-10 px-3 py-3 text-center">#</th>
                <th className="px-4 py-3">Partner Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="min-w-[260px] px-4 py-3">Description</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {partners.map((partner, idx) => (
                <tr
                  key={partner.id}
                  className="transition-colors hover:bg-[#f8faff]"
                >
                  <td className="px-3 py-3 text-center font-bold text-mute">
                    {idx + 1}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-bold text-ink">
                    {partner.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={badgeClass('b')}>{partner.category}</span>
                  </td>
                  <td className="px-4 py-3 text-[0.85rem] text-mute">
                    {partner.description}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      type="button"
                      className={chipClass(partner.website)}
                      disabled={busy}
                      onClick={() =>
                        void run(() => portalApi.togglePartner(partner.id))
                      }
                    >
                      {partner.website ? 'Shown on website' : 'Hidden'}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        className={buttonClass('outline', { small: true })}
                        onClick={() => setViewingPartnerId(partner.id)}
                      >
                        <Icon name="eye" />
                        View
                      </button>
                      <button
                        type="button"
                        className={buttonClass('outline', { small: true })}
                        onClick={() => startEditPartner(partner)}
                      >
                        <Icon name="pencil" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={buttonClass('danger', { small: true })}
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () => portalApi.removePartner(partner.id),
                            'Partner removed',
                          )
                        }
                      >
                        <Icon name="trash-2" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customers on Website */}
      <div className={cardClass}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="font-display text-[1.12rem] font-bold">
            Customers Shown on Website
          </h2>
          <span className={badgeClass('b')}>{liveCustomers} live</span>
        </div>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                <th className="w-10 px-3 py-3 text-center">#</th>
                <th className="px-4 py-3">Customer Name</th>
                <th className="px-4 py-3">Sector</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-right">Website</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((customer, idx) => (
                <tr
                  key={customer.id}
                  className="transition-colors hover:bg-[#f8faff]"
                >
                  <td className="px-3 py-2.5 text-center font-bold text-mute">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-ink">
                    {customer.name}
                  </td>
                  <td className="px-4 py-2.5 text-mute">{customer.sector}</td>
                  <td className="px-4 py-2.5 text-mute">{customer.contact}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      className={chipClass(customer.website)}
                      disabled={busy}
                      onClick={() =>
                        void run(() =>
                          portalApi.toggleCustomerWebsite(customer.id),
                        )
                      }
                    >
                      {customer.website ? 'Shown on website' : 'Hidden'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Partner Promoter Referrals & Percentage Commissions */}
      <div className={`${cardClass} mt-6 overflow-hidden !p-0`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#f8faff] px-5 py-3.5">
          <div>
            <h3 className="font-display text-[1.05rem] font-bold text-ink">
              Partner Promoter Referrals &amp; Commissions ({referrals.length})
            </h3>
            <p className="text-[0.8rem] text-mute">
              When a partner brings a customer, set the deal value, commission
              percentage (%), and payout status.
            </p>
          </div>
        </div>
        {referrals.length === 0 ? (
          <p className="p-6 text-center text-[0.86rem] text-mute">
            No customer referrals submitted by partners yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-[0.85rem]">
              <thead>
                <tr className="border-b border-line bg-[#f4f7fc] text-[0.74rem] font-extrabold uppercase tracking-wider text-mute">
                  <th className="px-4 py-3">Promoter Partner</th>
                  <th className="px-4 py-3">Referred Customer</th>
                  <th className="px-4 py-3">System</th>
                  <th className="px-4 py-3">Deal Value (ETB)</th>
                  <th className="px-4 py-3">Commission %</th>
                  <th className="px-4 py-3">Earned (ETB)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {referrals.map((ref) => {
                  const draft = refDrafts[ref.id] ?? {
                    dealAmount: String(ref.dealAmount),
                    commissionPercent: String(ref.commissionPercent),
                    status: ref.status,
                  };
                  const previewCommission = Math.round(
                    ((Number(draft.dealAmount) || 0) *
                      (Number(draft.commissionPercent) || 0)) /
                      100,
                  );
                  return (
                    <tr key={ref.id} className="hover:bg-[#f8faff]">
                      <td className="px-4 py-3">
                        <b className="block text-ink">{ref.organizationName}</b>
                        <span className="text-[0.74rem] font-bold text-brand">
                          {ref.referralCode}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <b className="block text-ink">{ref.customerName}</b>
                        <span className="text-[0.76rem] text-mute">
                          {ref.customerPhone}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-ink">
                        {ref.systemInterest}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          value={draft.dealAmount}
                          onChange={(e) =>
                            setRefDrafts((prev) => ({
                              ...prev,
                              [ref.id]: { ...draft, dealAmount: e.target.value },
                            }))
                          }
                          className="w-28 rounded-lg border border-line px-2 py-1 text-[0.82rem]"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={draft.commissionPercent}
                          onChange={(e) =>
                            setRefDrafts((prev) => ({
                              ...prev,
                              [ref.id]: {
                                ...draft,
                                commissionPercent: e.target.value,
                              },
                            }))
                          }
                          className="w-20 rounded-lg border border-line px-2 py-1 text-[0.82rem]"
                        />
                      </td>
                      <td className="px-4 py-3 font-extrabold text-ok">
                        {previewCommission.toLocaleString()} ETB
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setRefDrafts((prev) => ({
                              ...prev,
                              [ref.id]: {
                                ...draft,
                                status: e.target.value as typeof draft.status,
                              },
                            }))
                          }
                          className="rounded-lg border border-line px-2 py-1 text-[0.82rem]"
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Active Deal">Active Deal</option>
                          <option value="Paid Out">Paid Out</option>
                          <option value="Declined">Declined</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            try {
                              await portalApi.updatePartnerReferral(ref.id, {
                                dealAmount: Number(draft.dealAmount) || 0,
                                commissionPercent:
                                  Number(draft.commissionPercent) || 0,
                                status: draft.status,
                              });
                              await loadProposals();
                              toast('Commission updated');
                            } catch (err) {
                              toast(
                                err instanceof Error
                                  ? err.message
                                  : 'Could not update referral',
                              );
                            }
                          }}
                          className={buttonClass('primary', { small: true })}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
