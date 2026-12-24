'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { portalApi } from '@/lib/api';
import { getWebsiteOrigin } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass, chipClass } from '@/lib/ui';
import type { TextBlock, TextSection, ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

type ManageTab =
  | 'header'
  | 'hero'
  | 'developed'
  | 'partners'
  | 'services'
  | 'team';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const twoGrid =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4';
const formClass =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4';
const chipsRow = 'flex flex-wrap gap-[0.4rem]';

const TABS: { key: ManageTab; label: string; desc: string }[] = [
  { key: 'header', label: 'Header & Nav', desc: 'Logo, CTA & menu links' },
  { key: 'hero', label: 'Hero & Body', desc: 'Headlines, vision, contact & footer' },
  { key: 'developed', label: 'Developed Systems', desc: 'Inventory, cargo, e-commerce, web' },
  { key: 'partners', label: 'Partners & Customers', desc: 'Partner cards & client chips' },
  { key: 'services', label: 'Services & Gallery', desc: 'Services list & site images' },
  { key: 'team', label: 'Team', desc: 'People shown on website' },
];

const PUBLIC_WEBSITE_URL = getWebsiteOrigin();

export function WebsiteView({ state, busy, run, toast }: ViewProps) {
  const {
    texts,
    navLinks = [],
    developed = [],
    partners = [],
    media,
    features,
    customers,
    team,
  } = state.data;

  const [tab, setTab] = useState<ManageTab>('header');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [showNavForm, setShowNavForm] = useState(false);
  const [showDevForm, setShowDevForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);

  // Header nav link form
  const [navLabel, setNavLabel] = useState('');
  const [navHref, setNavHref] = useState('#');
  const [viewingNavId, setViewingNavId] = useState<string | null>(null);
  const [editingNavId, setEditingNavId] = useState<string | null>(null);
  const [editNavLabel, setEditNavLabel] = useState('');
  const [editNavHref, setEditNavHref] = useState('');

  // Developed system form
  const [devBadge, setDevBadge] = useState('');
  const [devTitle, setDevTitle] = useState('');
  const [devSubtitle, setDevSubtitle] = useState('');
  const [devIcon, setDevIcon] = useState('Package');
  const [devAccent, setDevAccent] = useState('#2f5bff');
  const [devDemoUrl, setDevDemoUrl] = useState('');
  const [devImage, setDevImage] = useState('');
  const [devHighlights, setDevHighlights] = useState('');
  const [devStack, setDevStack] = useState(
    'Next.js, Node.js, Express, NestJS, TypeScript, PostgreSQL, REST API',
  );
  const devFileRef = useRef<HTMLInputElement>(null);

  // Partner form
  const [partnerName, setPartnerName] = useState('');
  const [partnerCategory, setPartnerCategory] = useState('Technology');
  const [partnerDesc, setPartnerDesc] = useState('');
  const [partnerIcon, setPartnerIcon] = useState('Building2');
  const [partnerHighlights, setPartnerHighlights] = useState('');

  // Service form
  const [featureTitle, setFeatureTitle] = useState('');
  const [featureDescription, setFeatureDescription] = useState('');

  // Incoming partner proposals
  const [partnerProposals, setPartnerProposals] = useState<
    Awaited<ReturnType<typeof portalApi.getPartnerProposals>>
  >([]);

  useEffect(() => {
    if (tab !== 'partners') return;
    portalApi
      .getPartnerProposals()
      .then(setPartnerProposals)
      .catch(() => setPartnerProposals([]));
  }, [tab]);

  const handleReviewProposal = async (
    id: string,
    status: 'Approved' | 'Changes Requested',
  ) => {
    try {
      await portalApi.reviewPartnerProposal(id, status);
      const next = await portalApi.getPartnerProposals();
      setPartnerProposals(next);
      toast(`Proposal ${status}`);
    } catch {
      toast('Could not update proposal status');
    }
  };

  const fileRef = useRef<HTMLInputElement>(null);
  const { pending, ask } = useConfirm();

  const textsFor = (sections: TextSection[]): TextBlock[] =>
    texts.filter((block) =>
      block.section ? sections.includes(block.section) : sections.includes('hero'),
    );

  const renderTextCards = (blocks: TextBlock[]) => (
    <div className={twoGrid}>
      {blocks.map((block) => {
        const value = drafts[block.id] ?? block.value;
        const dirty = value !== block.value;
        return (
          <div className={cardClass} key={block.id}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor={block.id} className="mt-0 font-bold">
                {block.title}
              </label>
              {dirty ? (
                <span className={badgeClass('w')}>Unsaved</span>
              ) : (
                <span className={badgeClass('o')}>Live</span>
              )}
            </div>
            <textarea
              id={block.id}
              rows={value.length > 90 ? 3 : 2}
              value={value}
              onChange={(event) =>
                setDrafts((current) => ({
                  ...current,
                  [block.id]: event.target.value,
                }))
              }
            />
            <div className="mt-[0.6rem] flex items-center justify-between gap-2">
              <small>{block.published}</small>
              <button
                type="button"
                className={buttonClass('primary')}
                disabled={busy || value.trim() === ''}
                onClick={() =>
                  void run(
                    () => portalApi.publishText(block.id, value),
                    `Published: ${block.title}`,
                  )
                }
              >
                <Icon name="send" />
                Publish
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  const uploadImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Choose an image file');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast('Choose an image under 2 MB');
      if (fileRef.current) fileRef.current.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        toast('The image could not be read');
        return;
      }
      void run(
        () => portalApi.addMedia(file.name, dataUrl),
        'Image added as a draft',
      );
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.onerror = () => {
      toast('The image could not be read');
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const addNavLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!navLabel.trim() || !navHref.trim()) return;
    await run(
      () => portalApi.addNavLink(navLabel.trim(), navHref.trim()),
      'Header link added to website',
    );
    setNavLabel('');
    setNavHref('#');
    setShowNavForm(false);
  };

  const saveEditNav = async (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    if (!editNavLabel.trim() || !editNavHref.trim()) return;
    await run(
      () =>
        portalApi.updateNavLink(id, editNavLabel.trim(), editNavHref.trim()),
      'Header link updated',
    );
    setEditingNavId(null);
  };

  const uploadDevImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Choose an image file');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast('Choose an image under 2 MB');
      if (devFileRef.current) devFileRef.current.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) setDevImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const addDeveloped = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!devTitle.trim() || !devSubtitle.trim()) return;
    await run(
      () =>
        portalApi.addDeveloped({
          badge: devBadge.trim() || 'Featured System',
          title: devTitle.trim(),
          subtitle: devSubtitle.trim(),
          icon: devIcon,
          accent: devAccent,
          image: devImage,
          demoUrl: devDemoUrl.trim(),
          highlightsText: devHighlights,
          stackText: devStack,
        }),
      'Developed system published to website',
    );
    setDevBadge('');
    setDevTitle('');
    setDevSubtitle('');
    setDevDemoUrl('');
    setDevImage('');
    if (devFileRef.current) devFileRef.current.value = '';
    setDevHighlights('');
    setShowDevForm(false);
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
      'Partner published to website',
    );
    setPartnerName('');
    setPartnerDesc('');
    setPartnerHighlights('');
  };

  const addFeature = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!featureTitle.trim() || !featureDescription.trim()) return;
    await run(
      () =>
        portalApi.addFeature(featureTitle.trim(), featureDescription.trim()),
      'Service added',
    );
    setFeatureTitle('');
    setFeatureDescription('');
    setShowServiceForm(false);
  };

  const liveNav = navLinks.filter((item) => item.website).length;
  const liveDev = developed.filter((item) => item.website).length;
  const livePartners = partners.filter((item) => item.website).length;
  const liveFeatures = features.filter((item) => item.website).length;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">
            Manage Website
          </h1>
          <p className="text-mute">
            Select any section below to edit headers, body text, developed
            systems, partners, services and team live on the public website.
          </p>
        </div>

        <a
          href={PUBLIC_WEBSITE_URL}
          target="_blank"
          rel="noreferrer"
          className={buttonClass('primary')}
        >
          <Icon name="globe" />
          Open Public Website
        </a>
      </div>

      {/* Live Overview Strip */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={cardClass}>
          <small>Header Links Live</small>
          <div className="mt-1 font-display text-[1.35rem] font-bold">
            {liveNav} / {navLinks.length}
          </div>
        </div>
        <div className={cardClass}>
          <small>Developed Systems</small>
          <div className="mt-1 font-display text-[1.35rem] font-bold">
            {liveDev} / {developed.length}
          </div>
        </div>
        <div className={cardClass}>
          <small>Partners Live</small>
          <div className="mt-1 font-display text-[1.35rem] font-bold">
            {livePartners} / {partners.length}
          </div>
        </div>
        <div className={cardClass}>
          <small>Services Live</small>
          <div className="mt-1 font-display text-[1.35rem] font-bold">
            {liveFeatures} / {features.length}
          </div>
        </div>
      </div>

      {/* Attractive Section Selector */}
      <div className="mb-5 grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-brand bg-brand text-white shadow-sm'
                  : 'border-line bg-surface text-ink hover:border-brand/50'
              }`}
            >
              <div className="text-[0.9rem] font-bold">{item.label}</div>
              <div
                className={`mt-0.5 text-[0.75rem] ${
                  active ? 'text-white/85' : 'text-mute'
                }`}
              >
                {item.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HEADER & NAVIGATION */}
      {tab === 'header' && (
        <>
          <h2 className="mb-2 font-display text-[1.15rem] font-bold">
            Header Brand &amp; CTA
          </h2>
          {renderTextCards(textsFor(['header']))}

          <div className={cardClass}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[1.1rem] font-bold">
                  Header Navigation Links
                </h2>
                <p className="text-mute">
                  Add, hide, or remove links shown in the top navigation bar.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={badgeClass('b')}>{liveNav} visible</span>
                <button
                  type="button"
                  className={buttonClass('primary', { small: true })}
                  onClick={() => setShowNavForm(true)}
                >
                  <Icon name="plus" />
                  Add Nav Link
                </button>
              </div>
            </div>

            <PortalModal
              open={viewingNavId !== null}
              title="Navigation Link Preview"
              onClose={() => setViewingNavId(null)}
            >
              {(() => {
                const link = navLinks.find((l) => l.id === viewingNavId);
                if (!link) return null;
                return (
                  <div className="grid gap-4">
                    <div className="rounded-xl border border-line bg-page p-4">
                      <div className="text-[0.82rem] font-bold text-mute">
                        Label
                      </div>
                      <div className="text-[1.1rem] font-extrabold text-ink">
                        {link.label}
                      </div>
                      <div className="mt-2 text-[0.82rem] font-bold text-mute">
                        Target Link
                      </div>
                      <div className="text-[0.95rem] font-bold text-brand">
                        {link.href}
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <a
                        href={`${getWebsiteOrigin()}${link.href}`}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonClass('outline')}
                      >
                        Open on Website
                      </a>
                      <button
                        type="button"
                        className={buttonClass('primary')}
                        onClick={() => setViewingNavId(null)}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                );
              })()}
            </PortalModal>

            <PortalModal
              open={editingNavId !== null}
              title="Edit Header Navigation Link"
              onClose={() => setEditingNavId(null)}
            >
              {editingNavId !== null ? (
                <form
                  onSubmit={(e) => void saveEditNav(e, editingNavId)}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <div>
                    <label className="block text-[0.82rem] font-bold">
                      Label *
                    </label>
                    <input
                      required
                      value={editNavLabel}
                      onChange={(e) => setEditNavLabel(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[0.82rem] font-bold">
                      Target Link *
                    </label>
                    <input
                      required
                      value={editNavHref}
                      onChange={(e) => setEditNavHref(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      className={buttonClass('outline')}
                      onClick={() => setEditingNavId(null)}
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
              open={showNavForm}
              title="Add Header Navigation Link"
              onClose={() => setShowNavForm(false)}
            >
              <form className="grid gap-3 sm:grid-cols-2" onSubmit={addNavLink}>
                <div>
                  <label htmlFor="navLabel">Link label</label>
                  <input
                    id="navLabel"
                    required
                    placeholder="e.g. Solutions"
                    value={navLabel}
                    onChange={(e) => setNavLabel(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="navHref">Target section or URL</label>
                  <input
                    id="navHref"
                    required
                    placeholder="e.g. #developed"
                    value={navHref}
                    onChange={(e) => setNavHref(e.target.value)}
                  />
                </div>
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    className={buttonClass('outline')}
                    onClick={() => setShowNavForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={buttonClass('primary')}
                    disabled={busy}
                  >
                    <Icon name="plus" />
                    Add nav link
                  </button>
                </div>
              </form>
            </PortalModal>

            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full border-collapse text-left text-[0.88rem]">
                <thead>
                  <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                    <th className="w-10 px-3 py-2.5 text-center">#</th>
                    <th className="px-4 py-2.5">Label</th>
                    <th className="px-4 py-2.5">Target Link</th>
                    <th className="px-4 py-2.5">Header</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {navLinks.map((link, idx) => (
                    <tr
                      key={link.id}
                      className="transition-colors hover:bg-[#f8faff]"
                    >
                      <td className="px-3 py-2.5 text-center font-bold text-mute">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-ink">
                        {link.label}
                      </td>
                      <td className="px-4 py-2.5 text-mute">{link.href}</td>
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          className={chipClass(link.website)}
                          disabled={busy}
                          onClick={() =>
                            void run(() => portalApi.toggleNavLink(link.id))
                          }
                        >
                          {link.website ? 'Visible' : 'Hidden'}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            className={buttonClass('outline', { small: true })}
                            onClick={() => setViewingNavId(link.id)}
                          >
                            <Icon name="eye" />
                            View
                          </button>
                          <button
                            type="button"
                            className={buttonClass('outline', { small: true })}
                            onClick={() => {
                              setViewingNavId(null);
                              setEditingNavId(link.id);
                              setEditNavLabel(link.label);
                              setEditNavHref(link.href);
                            }}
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
                                () => portalApi.removeNavLink(link.id),
                                'Navigation link removed',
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
        </>
      )}

      {/* TAB 2: HERO & BODY TEXTS */}
      {tab === 'hero' && (
        <>
          <h2 className="mb-2 font-display text-[1.15rem] font-bold">
            Hero, Vision, Contact &amp; Footer Texts
          </h2>
          {renderTextCards(textsFor(['hero', 'vision', 'contact', 'footer']))}
        </>
      )}

      {/* TAB 3: DEVELOPED SYSTEMS */}
      {tab === 'developed' && (
        <>
          <h2 className="mb-2 font-display text-[1.15rem] font-bold">
            Developed Systems Section Header &amp; Body
          </h2>
          {renderTextCards(textsFor(['developed']))}

          <div className={cardClass}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[1.1rem] font-bold">
                  Developed Systems
                </h2>
                <p className="text-mute">
                  Showcase Inventory Systems, Cargo Management, E-commerce, Web
                  Development or any new product directly on the website.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={badgeClass('b')}>{liveDev} live</span>
                <button
                  type="button"
                  className={buttonClass('primary', { small: true })}
                  onClick={() => setShowDevForm(true)}
                >
                  <Icon name="plus" />
                  Add System
                </button>
              </div>
            </div>

            <PortalModal
              open={showDevForm}
              title="Add Developed System"
              subtitle="Showcase a system with its image, description and live link."
              onClose={() => setShowDevForm(false)}
            >
              <form className="grid gap-3 sm:grid-cols-2" onSubmit={addDeveloped}>
              <div>
                <label htmlFor="devTitle">System title *</label>
                <input
                  id="devTitle"
                  required
                  placeholder="e.g. Pharmacy Inventory System"
                  value={devTitle}
                  onChange={(e) => setDevTitle(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="devBadge">Badge / Tag *</label>
                <input
                  id="devBadge"
                  required
                  placeholder="e.g. Inventory Variant"
                  value={devBadge}
                  onChange={(e) => setDevBadge(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="devSubtitle">Short description *</label>
                <input
                  id="devSubtitle"
                  required
                  placeholder="Describe what this system solves..."
                  value={devSubtitle}
                  onChange={(e) => setDevSubtitle(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="devDemoUrl">System Link / URL (optional)</label>
                <input
                  id="devDemoUrl"
                  type="url"
                  placeholder="https://your-system-link.com"
                  value={devDemoUrl}
                  onChange={(e) => setDevDemoUrl(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="devImageFile">System Image (PNG/JPG under 2 MB)</label>
                <div className="mt-1 flex items-center gap-3">
                  <label
                    htmlFor="devImageFile"
                    className={`mt-0 ${buttonClass('outline', { small: true })}`}
                  >
                    <Icon name="image" />
                    {devImage ? 'Change image' : 'Upload image'}
                  </label>
                  <input
                    ref={devFileRef}
                    id="devImageFile"
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={uploadDevImage}
                  />
                  {devImage ? (
                    <img
                      src={devImage}
                      alt="System preview"
                      className="h-10 w-16 rounded-lg border border-line object-cover"
                    />
                  ) : null}
                </div>
              </div>
              <div>
                <label htmlFor="devIcon">Icon</label>
                <select
                  id="devIcon"
                  value={devIcon}
                  onChange={(e) => setDevIcon(e.target.value)}
                >
                  <option value="Package">Package (Inventory)</option>
                  <option value="Truck">Truck (Cargo / Logistics)</option>
                  <option value="ShoppingCart">ShoppingCart (E-commerce)</option>
                  <option value="Globe">Globe (Web Development)</option>
                  <option value="Layers">Layers (ERP / System)</option>
                  <option value="Database">Database</option>
                </select>
              </div>
              <div>
                <label htmlFor="devAccent">Accent color</label>
                <select
                  id="devAccent"
                  value={devAccent}
                  onChange={(e) => setDevAccent(e.target.value)}
                >
                  <option value="#2f5bff">Brand Blue (#2f5bff)</option>
                  <option value="#078930">Emerald Green (#078930)</option>
                  <option value="#0d9488">Teal (#0d9488)</option>
                  <option value="#7c3aed">Purple (#7c3aed)</option>
                </select>
              </div>
              <div>
                <label htmlFor="devHighlights">
                  Key highlights (one per line)
                </label>
                <textarea
                  id="devHighlights"
                  rows={3}
                  placeholder={'Barcode scanning\nExpiry alerts\nSupplier orders'}
                  value={devHighlights}
                  onChange={(e) => setDevHighlights(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="devStack">Tech stack (comma separated)</label>
                <input
                  id="devStack"
                  value={devStack}
                  onChange={(e) => setDevStack(e.target.value)}
                />
                <div className="mt-3 flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    className={buttonClass('outline')}
                    onClick={() => setShowDevForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={buttonClass('primary')}
                    disabled={busy}
                  >
                    <Icon name="plus" />
                    Add developed system
                  </button>
                </div>
              </div>
            </form>
            </PortalModal>

            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full border-collapse text-left text-[0.88rem]">
                <thead>
                  <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                    <th className="w-10 px-3 py-2.5 text-center">#</th>
                    <th className="px-4 py-2.5">Image</th>
                    <th className="px-4 py-2.5">System &amp; Badge</th>
                    <th className="min-w-[240px] px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5">Live Link</th>
                    <th className="px-4 py-2.5">Website</th>
                    <th className="px-4 py-2.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {developed.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#f8faff]"
                    >
                      <td className="px-3 py-2.5 text-center font-bold text-mute">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-2.5">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-10 w-16 rounded-md border border-line object-cover"
                          />
                        ) : (
                          <span className="text-[0.76rem] text-mute">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="font-bold text-ink">{item.title}</div>
                        <span className={`mt-1 ${badgeClass('b')}`}>
                          {item.badge}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-[0.84rem] text-mute">
                        {item.subtitle}
                      </td>
                      <td className="px-4 py-2.5">
                        {item.demoUrl ? (
                          <a
                            href={item.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[0.82rem] font-bold text-brand hover:underline"
                          >
                            Open Link
                          </a>
                        ) : (
                          <span className="text-[0.76rem] text-mute">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          className={chipClass(item.website)}
                          disabled={busy}
                          onClick={() =>
                            void run(() => portalApi.toggleDeveloped(item.id))
                          }
                        >
                          {item.website ? 'Shown on website' : 'Hidden'}
                        </button>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          className={buttonClass('danger', { small: true })}
                          disabled={busy}
                          onClick={() =>
                            void run(
                              () => portalApi.removeDeveloped(item.id),
                              'Developed system removed',
                            )
                          }
                        >
                          <Icon name="trash-2" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TAB 4: PARTNERS & CUSTOMERS */}
      {tab === 'partners' && (
        <>
          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-[1.1rem] font-bold">
                Incoming Partner Proposals
              </h2>
              <span className={badgeClass('b')}>
                {partnerProposals.length} submitted
              </span>
            </div>
            <p className="text-mute">
              Review proposals sent from the Website Partner Hub and approve
              them to unlock the Partner Dashboard.
            </p>
            {partnerProposals.length === 0 ? (
              <p className="mt-3 text-[0.9rem] text-mute">
                No partner proposals submitted yet.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-line">
                {partnerProposals.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-3 py-3"
                  >
                    <div className="min-w-[240px] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong>{item.title}</strong>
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
                      <div className="mt-0.5 text-[0.84rem] text-mute">
                        {item.organizationName} · {item.contactName} (
                        {item.email}) · {item.category}
                      </div>
                      <p className="mt-1 text-[0.88rem]">{item.summary}</p>
                      {item.attachments.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.attachments.map((att, idx) => (
                            <a
                              key={`${att.name}-${idx}`}
                              href={att.dataUrl}
                              download={att.name}
                              className="rounded-lg border border-line bg-page px-2 py-0.5 text-[0.76rem] font-bold text-brand hover:underline"
                            >
                              {att.name}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className={chipsRow}>
                      <button
                        type="button"
                        className={buttonClass('primary', { small: true })}
                        disabled={item.status === 'Approved'}
                        onClick={() =>
                          void handleReviewProposal(item.id, 'Approved')
                        }
                      >
                        <Icon name="check" />
                        {item.status === 'Approved' ? 'Approved' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        className={buttonClass('outline', { small: true })}
                        onClick={() =>
                          void handleReviewProposal(
                            item.id,
                            'Changes Requested',
                          )
                        }
                      >
                        Request Changes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <h2 className="mb-2 font-display text-[1.15rem] font-bold">
            Partners Section Header, Body &amp; CTA
          </h2>
          {renderTextCards(textsFor(['partners']))}

          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-[1.1rem] font-bold">
                Add &amp; Manage Partners
              </h2>
              <span className={badgeClass('b')}>{livePartners} live</span>
            </div>

            <form className="my-4 grid gap-3 sm:grid-cols-2" onSubmit={addPartner}>
              <div>
                <label htmlFor="pName">Partner name *</label>
                <input
                  id="pName"
                  required
                  placeholder="e.g. EthioPay Gateway"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="pCat">Category *</label>
                <input
                  id="pCat"
                  required
                  placeholder="e.g. Payments, Logistics, Technology"
                  value={partnerCategory}
                  onChange={(e) => setPartnerCategory(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pDesc">Description *</label>
                <input
                  id="pDesc"
                  required
                  placeholder="How we collaborate together..."
                  value={partnerDesc}
                  onChange={(e) => setPartnerDesc(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="pIcon">Icon</label>
                <select
                  id="pIcon"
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
                <label htmlFor="pHighlights">Highlights (one per line)</label>
                <input
                  id="pHighlights"
                  placeholder="e.g. Instant payment sync"
                  value={partnerHighlights}
                  onChange={(e) => setPartnerHighlights(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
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

            <div className="divide-y divide-line">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-[0.85rem]"
                >
                  <div className="min-w-[240px] flex-1">
                    <div className="flex items-center gap-2">
                      <strong>{partner.name}</strong>
                      <span className={badgeClass('b')}>
                        {partner.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.88rem] text-mute">
                      {partner.description}
                    </p>
                  </div>
                  <div className={chipsRow}>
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
                </div>
              ))}
            </div>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-[1.1rem] font-bold">
                Customers shown on website
              </h2>
              <span className={badgeClass('b')}>
                {customers.filter((c) => c.website).length} live
              </span>
            </div>
            <div className="divide-y divide-line">
              {customers.map((customer) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 py-[0.7rem]"
                  key={customer.id}
                >
                  <div>
                    <strong>{customer.name}</strong>{' '}
                    <span className="text-[0.88rem] text-mute">
                      ({customer.sector})
                    </span>
                  </div>
                  <button
                    type="button"
                    className={chipClass(customer.website)}
                    disabled={busy}
                    onClick={() =>
                      void run(() => portalApi.toggleCustomerWebsite(customer.id))
                    }
                  >
                    {customer.website ? 'Shown on website' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* TAB 5: SERVICES & GALLERY */}
      {tab === 'services' && (
        <>
          <h2 className="mb-2 font-display text-[1.15rem] font-bold">
            Services Section Header &amp; Body
          </h2>
          {renderTextCards(textsFor(['services']))}

          <div className={cardClass}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[1.1rem] font-bold">
                Services &amp; features
              </h2>
              <div className="flex items-center gap-2">
                <span className={badgeClass('b')}>{liveFeatures} live</span>
                <button
                  type="button"
                  className={buttonClass('primary', { small: true })}
                  onClick={() => setShowServiceForm(true)}
                >
                  <Icon name="plus" />
                  Add Service
                </button>
              </div>
            </div>
            <PortalModal
              open={showServiceForm}
              title="Add Service / Feature"
              onClose={() => setShowServiceForm(false)}
            >
              <form className="grid gap-3" onSubmit={addFeature}>
                <div>
                  <label htmlFor="fTitle">Service title</label>
                  <input
                    id="fTitle"
                    required
                    placeholder="e.g. Mobile app support"
                    value={featureTitle}
                    onChange={(event) => setFeatureTitle(event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="fDesc">Short description</label>
                  <input
                    id="fDesc"
                    required
                    placeholder="What it does for the customer"
                    value={featureDescription}
                    onChange={(event) =>
                      setFeatureDescription(event.target.value)
                    }
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className={buttonClass('outline')}
                    onClick={() => setShowServiceForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={buttonClass('primary')}
                    disabled={busy}
                  >
                    <Icon name="plus" />
                    Add service
                  </button>
                </div>
              </form>
            </PortalModal>

            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full border-collapse text-left text-[0.88rem]">
                <thead>
                  <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                    <th className="w-10 px-3 py-2.5 text-center">#</th>
                    <th className="px-4 py-2.5">Service Title</th>
                    <th className="min-w-[260px] px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5">Website</th>
                    <th className="px-4 py-2.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {features.map((feature, idx) => (
                    <tr
                      key={feature.id}
                      className="transition-colors hover:bg-[#f8faff]"
                    >
                      <td className="px-3 py-2.5 text-center font-bold text-mute">
                        {idx + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-bold text-ink">
                        {feature.title}
                      </td>
                      <td className="px-4 py-2.5 text-[0.84rem] text-mute">
                        {feature.description}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <button
                          type="button"
                          className={chipClass(feature.website)}
                          disabled={busy}
                          onClick={() =>
                            void run(() => portalApi.toggleFeature(feature.id))
                          }
                        >
                          {feature.website ? 'Shown on website' : 'Hidden'}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right">
                        <button
                          type="button"
                          className={buttonClass('danger', { small: true })}
                          disabled={busy}
                          onClick={() =>
                            ask(`f-${feature.id}`, () =>
                              void run(
                                () => portalApi.removeFeature(feature.id),
                                'Service removed',
                              ),
                            )
                          }
                        >
                          <Icon name="trash-2" />
                          {pending === `f-${feature.id}` ? 'Confirm' : ''}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-[1.1rem] font-bold">
                Gallery images
              </h2>
              <span className={badgeClass('b')}>
                {media.filter((m) => m.live).length} live
              </span>
            </div>
            <div className="my-4 flex flex-wrap items-center gap-[0.8rem]">
              <label
                htmlFor="imgFile"
                className={`mt-0 ${buttonClass('primary')}`}
              >
                <Icon name="image" />
                Choose image
              </label>
              <input
                ref={fileRef}
                id="imgFile"
                type="file"
                accept="image/*"
                hidden
                onChange={uploadImage}
              />
              <small>PNG or JPG under 2 MB.</small>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-[0.9rem]">
              {media.map((item) => (
                <div
                  className="overflow-hidden rounded-[10px] border border-line bg-page"
                  key={item.id}
                >
                  {item.src ? (
                    <img
                      src={item.src}
                      alt={item.name}
                      className="block h-[110px] w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-[110px] place-items-center bg-[#f1f4f9] font-bold text-mute">
                      {item.name}
                    </div>
                  )}
                  <div className="p-[0.65rem]">
                    <div className="truncate font-bold">{item.name}</div>
                    <div className="mt-[0.45rem] flex flex-wrap items-center justify-between gap-1">
                      <button
                        type="button"
                        className={chipClass(item.live)}
                        disabled={busy}
                        onClick={() =>
                          void run(() => portalApi.toggleMedia(item.id))
                        }
                      >
                        {item.live ? 'Live' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        className={buttonClass('danger', { small: true })}
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () => portalApi.removeMedia(item.id),
                            'Image removed',
                          )
                        }
                      >
                        <Icon name="trash-2" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* TAB 6: TEAM */}
      {tab === 'team' && (
        <div className={cardClass}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-display text-[1.1rem] font-bold">
              Team shown on website
            </h2>
            <span className={badgeClass('b')}>
              {team.filter((m) => m.website).length} live
            </span>
          </div>
          <div className="divide-y divide-line">
            {team.map((member) => (
              <div
                className="flex flex-wrap items-center justify-between gap-3 py-[0.7rem]"
                key={member.id}
              >
                <div>
                  <strong>{member.name}</strong>{' '}
                  <span className="text-[0.88rem] text-mute">
                    {member.title}
                  </span>
                </div>
                <button
                  type="button"
                  className={chipClass(member.website)}
                  disabled={busy}
                  onClick={() =>
                    void run(() => portalApi.toggleTeamWebsite(member.id))
                  }
                >
                  {member.website ? 'Shown on website' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
