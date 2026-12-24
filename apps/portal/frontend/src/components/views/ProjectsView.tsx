'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { addDaysIso, etb, plural, STAGES, TONE } from '@/lib/portal';
import { badgeClass, buttonClass } from '@/lib/ui';
import type { Project, ProjectChecklistItem, ViewProps } from '@/lib/types';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

const PRIORITIES = ['Standard', 'High', 'Urgent'];

const DEFAULT_CHECKLIST: ProjectChecklistItem[] = [
  { label: 'Customer Requirements Gathered & Approved', checked: true },
  { label: 'UI/UX Design & Wireframes Approved', checked: false },
  { label: 'Database & Backend API Setup', checked: false },
  { label: 'Core System Modules Built', checked: false },
  { label: 'Testing & Quality Assurance', checked: false },
  { label: 'User Training & Handover', checked: false },
  { label: 'Live Deployment & Support', checked: false },
];

export function ProjectsView({ state, today, busy, run, toast }: ViewProps) {
  const { customers, team, projects } = state.data;
  const firstCustomer = customers[0]?.name ?? '';
  const firstOwner = team[0]?.name ?? '';

  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [layout, setLayout] = useState<'both' | 'board' | 'table'>('both');

  // Add / Edit / View / Print Paper Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [viewing, setViewing] = useState<Project | null>(null);
  const [printing, setPrinting] = useState<Project | null>(null);
  const [paperChecklist, setPaperChecklist] = useState<ProjectChecklistItem[]>(
    [],
  );

  const [name, setName] = useState('');
  const [customer, setCustomer] = useState(firstCustomer);
  const [manualCustomer, setManualCustomer] = useState('');
  const [owner, setOwner] = useState(firstOwner);
  const [stage, setStage] = useState('Planning');
  const [progress, setProgress] = useState('10');
  const [due, setDue] = useState(addDaysIso(30));
  const [budget, setBudget] = useState('');
  const [priority, setPriority] = useState('Standard');

  // Customer Info Gathering + Requirements + Design Area
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [requirements, setRequirements] = useState('');
  const [designNotes, setDesignNotes] = useState('');
  const [techStack, setTechStack] = useState(
    'Next.js, Node.js, Express, PostgreSQL',
  );
  const [deliveredDate, setDeliveredDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    '50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)',
  );
  const [onlineAgreementConfirmed, setOnlineAgreementConfirmed] =
    useState(false);
  const [customerSignatureName, setCustomerSignatureName] = useState('');

  // Paper-only editable fields (synced when opening Print Paper)
  const [paperDeliveredDate, setPaperDeliveredDate] = useState('');
  const [paperPaymentMethod, setPaperPaymentMethod] = useState('');
  const [paperOnlineConfirmed, setPaperOnlineConfirmed] = useState(false);
  const [paperSignatureName, setPaperSignatureName] = useState('');

  const [checklist, setChecklist] = useState<ProjectChecklistItem[]>(() =>
    DEFAULT_CHECKLIST.map((item) => ({ ...item })),
  );
  const [newCheckLabel, setNewCheckLabel] = useState('');

  const resetForm = () => {
    setEditing(null);
    setName('');
    setCustomer(firstCustomer);
    setManualCustomer('');
    setOwner(firstOwner);
    setStage('Planning');
    setProgress('10');
    setDue(addDaysIso(30));
    setBudget('');
    setPriority('Standard');
    setContactPerson('');
    setContactPhone('');
    setContactEmail('');
    setBusinessType('');
    setRequirements('');
    setDesignNotes('');
    setTechStack('Next.js, Node.js, Express, PostgreSQL');
    setDeliveredDate('');
    setPaymentMethod(
      '50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)',
    );
    setOnlineAgreementConfirmed(false);
    setCustomerSignatureName('');
    setChecklist(DEFAULT_CHECKLIST.map((item) => ({ ...item })));
    setNewCheckLabel('');
  };

  const openAdd = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setName(project.name);
    setCustomer(project.customer);
    setManualCustomer('');
    setOwner(project.owner || '');
    setStage(project.stage || 'Planning');
    setProgress(String(project.progress ?? 10));
    setDue(project.due || addDaysIso(30));
    setBudget(String(project.budget ?? 0));
    setPriority(project.priority || 'Standard');
    setContactPerson(project.contactPerson || '');
    setContactPhone(project.contactPhone || '');
    setContactEmail(project.contactEmail || '');
    setBusinessType(project.businessType || '');
    setRequirements(project.requirements || '');
    setDesignNotes(project.designNotes || '');
    setTechStack(
      project.techStack || 'Next.js, Node.js, Express, PostgreSQL',
    );
    setDeliveredDate(project.deliveredDate || '');
    setPaymentMethod(
      project.paymentMethod ||
        '50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)',
    );
    setOnlineAgreementConfirmed(Boolean(project.onlineAgreementConfirmed));
    setCustomerSignatureName(project.customerSignatureName || '');
    setChecklist(
      project.checklist && project.checklist.length > 0
        ? project.checklist.map((item) => ({ ...item }))
        : DEFAULT_CHECKLIST.map((item) => ({ ...item })),
    );
    setNewCheckLabel('');
    setFormOpen(true);
  };

  const openPaper = (project: Project) => {
    setPaperChecklist(
      project.checklist && project.checklist.length > 0
        ? project.checklist.map((item) => ({ ...item }))
        : DEFAULT_CHECKLIST.map((item) => ({ ...item })),
    );
    setPaperDeliveredDate(project.deliveredDate || project.due || today);
    setPaperPaymentMethod(
      project.paymentMethod ||
        '50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)',
    );
    setPaperOnlineConfirmed(Boolean(project.onlineAgreementConfirmed));
    setPaperSignatureName(
      project.customerSignatureName || project.contactPerson || '',
    );
    setPrinting(project);
  };

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (stageFilter !== 'All' && project.stage !== stageFilter) return false;
      if (!q) return true;
      return `${project.name} ${project.customer} ${project.owner} ${
        project.contactPerson ?? ''
      } ${project.businessType ?? ''} ${project.requirements ?? ''} ${
        project.designNotes ?? ''
      }`
        .toLowerCase()
        .includes(q);
    });
  }, [projects, query, stageFilter]);

  const inProgress = projects.filter(
    (project) => project.stage !== 'Delivered',
  ).length;
  const deliveredCount = projects.filter(
    (project) => project.stage === 'Delivered',
  ).length;
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    const isManual = customer === '__manual__';
    const chosenCustomer = (
      isManual ? manualCustomer : customer || firstCustomer
    ).trim();
    if (!chosenCustomer) return;

    await run(async () => {
      if (
        isManual &&
        !customers.some(
          (c) => c.name.toLowerCase() === chosenCustomer.toLowerCase(),
        )
      ) {
        await portalApi.addCustomer({
          name: chosenCustomer,
          sector: businessType.trim() || 'General',
          contact:
            [contactPerson.trim(), contactPhone.trim(), contactEmail.trim()]
              .filter(Boolean)
              .join(' · ') || 'Manual entry',
        });
      }

      if (editing) {
        return portalApi.updateProject(editing.id, {
          name: name.trim(),
          customer: chosenCustomer,
          owner,
          stage,
          progress: Number(progress) || 0,
          due,
          budget: Number(budget) || 0,
          priority,
          contactPerson,
          contactPhone,
          contactEmail,
          businessType,
          requirements,
          designNotes,
          techStack,
          deliveredDate,
          paymentMethod,
          onlineAgreementConfirmed,
          customerSignatureName,
          checklist,
        });
      }

      return portalApi.addProject({
        name: name.trim(),
        customer: chosenCustomer,
        owner,
        stage,
        due,
        budget: Number(budget) || 0,
        priority,
        contactPerson,
        contactPhone,
        contactEmail,
        businessType,
        requirements,
        designNotes,
        techStack,
        deliveredDate,
        paymentMethod,
        onlineAgreementConfirmed,
        customerSignatureName,
        checklist,
      });
    }, editing ? 'Project updated' : 'Project registered');

    setFormOpen(false);
    resetForm();
  };

  return (
    <div className="grid gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold text-ink">
            Projects &amp; Requirements
          </h1>
          <p className="text-mute">
            {plural(inProgress, 'project')} in progress · Gather customer
            information, requirements, and system design for every project.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          disabled={busy}
          className={buttonClass('primary')}
        >
          <Icon name="plus" />
          Register Project
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.76rem] font-bold uppercase tracking-wider text-mute">
            Total Registered
          </span>
          <b className="mt-1 block font-display text-[1.6rem] font-extrabold text-ink">
            {projects.length}
          </b>
        </div>
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.76rem] font-bold uppercase tracking-wider text-mute">
            Active / In Progress
          </span>
          <b className="mt-1 block font-display text-[1.6rem] font-extrabold text-brand">
            {inProgress}
          </b>
        </div>
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.76rem] font-bold uppercase tracking-wider text-mute">
            Delivered
          </span>
          <b className="mt-1 block font-display text-[1.6rem] font-extrabold text-ok">
            {deliveredCount}
          </b>
        </div>
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.76rem] font-bold uppercase tracking-wider text-mute">
            Total Portfolio Budget
          </span>
          <b className="mt-1 block font-display text-[1.4rem] font-extrabold text-ink">
            {etb(totalBudget)}
          </b>
        </div>
      </div>

      {/* Filter & Layout Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-white p-3.5">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-[360px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute">
              <Icon name="search" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, customers, requirements..."
              className="w-full rounded-xl border border-line bg-page py-2 pl-9 pr-3 text-[0.86rem] font-semibold text-ink focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="rounded-xl border border-line bg-page px-3 py-2 text-[0.84rem] font-bold text-ink"
          >
            <option value="All">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-line bg-page p-1">
          {(
            [
              ['both', 'Board + Table'],
              ['board', 'Board'],
              ['table', 'Table'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setLayout(key)}
              className={`rounded-lg px-3 py-1.5 text-[0.8rem] font-bold transition ${
                layout === key
                  ? 'bg-brand text-white shadow-xs'
                  : 'text-mute hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban Board */}
      {layout !== 'table' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STAGES.map((stageName, stageIndex) => {
            const list = filteredProjects.filter(
              (project) => project.stage === stageName,
            );
            return (
              <div
                key={stageName}
                className="rounded-[14px] border border-line bg-[#eef2f8] p-[0.85rem]"
              >
                <div className="mb-[0.7rem] flex items-center justify-between font-bold">
                  <span>{stageName}</span>
                  <span className={badgeClass(TONE[stageName])}>
                    {list.length}
                  </span>
                </div>
                {list.length === 0 ? (
                  <p className="rounded-[10px] border border-dashed border-line bg-white/70 p-4 text-center text-[0.82rem] text-mute">
                    No projects in {stageName}.
                  </p>
                ) : (
                  list.map((project) => {
                    const late =
                      project.due &&
                      project.due < today &&
                      project.stage !== 'Delivered';
                    return (
                      <div
                        key={project.id}
                        className="mb-[0.6rem] rounded-[12px] border border-line bg-white p-[0.9rem] shadow-xs last:mb-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[0.95rem] font-bold text-ink">
                            {project.name}
                          </h4>
                          {project.priority && project.priority !== 'Standard' ? (
                            <span
                              className={badgeClass(
                                project.priority === 'Urgent' ? 'x' : 'w',
                              )}
                            >
                              {project.priority}
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1 text-[0.84rem] text-mute">
                          {project.customer}
                          {project.owner ? `, ${project.owner}` : ''}
                        </p>
                        {project.contactPerson ? (
                          <p className="text-[0.78rem] text-mute">
                            Contact: {project.contactPerson}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[0.82rem]">
                          {late ? (
                            <span className="font-bold text-bad">
                              Past due: {project.due}
                            </span>
                          ) : (
                            `Due ${project.due}`
                          )}
                          {project.budget ? `, ${etb(project.budget)}` : ''}
                        </p>

                        {(project.requirements || project.designNotes) ? (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {project.requirements ? (
                              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[0.7rem] font-bold text-brand">
                                Requirements
                              </span>
                            ) : null}
                            {project.designNotes ? (
                              <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[0.7rem] font-bold text-purple-700">
                                Design Notes
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        <div className="my-2.5 h-[6px] overflow-hidden rounded-full bg-[#e6eaf3]">
                          <span
                            className="block h-full bg-brand"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-2 py-1 text-[0.76rem] font-bold text-ink transition hover:border-brand hover:text-brand"
                              onClick={() => setViewing(project)}
                            >
                              View
                            </button>
                            <button
                              type="button"
                              className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-2 py-1 text-[0.76rem] font-bold text-ink transition hover:border-brand hover:text-brand"
                              onClick={() => openEdit(project)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="inline-flex items-center justify-center rounded-lg border border-brand/30 bg-tint px-2 py-1 text-[0.76rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                              onClick={() => openPaper(project)}
                            >
                              Paper
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              className={buttonClass('outline', { small: true })}
                              disabled={busy || stageIndex === 0}
                              aria-label="Move back"
                              onClick={() =>
                                void run(
                                  () => portalApi.moveProject(project.id, -1),
                                  `Moved to ${STAGES[stageIndex - 1] ?? ''}`,
                                )
                              }
                            >
                              <Icon name="arrow-left" />
                            </button>
                            <span className="text-[0.8rem] font-bold text-mute">
                              {project.progress}%
                            </span>
                            <button
                              type="button"
                              className={buttonClass('outline', { small: true })}
                              disabled={busy || stageIndex === STAGES.length - 1}
                              aria-label="Move forward"
                              onClick={() =>
                                void run(
                                  () => portalApi.moveProject(project.id, 1),
                                  `Moved to ${STAGES[stageIndex + 1] ?? ''}`,
                                )
                              }
                            >
                              <Icon name="arrow-right" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* All Registered Projects Table (Excel-style) */}
      {layout !== 'board' ? (
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line bg-[#f8faff] px-5 py-3.5">
            <div>
              <h2 className="font-display text-[1.05rem] font-bold text-ink">
                All Registered Projects ({filteredProjects.length})
              </h2>
              <p className="text-[0.8rem] text-mute">
                Complete register including customer info, requirements, design
                notes, and budget.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-[0.86rem]">
              <thead>
                <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Customer &amp; Contact</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Due &amp; Budget</th>
                  <th className="px-4 py-3">Specs &amp; Design</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-[#f8faff]">
                    <td className="px-4 py-3">
                      <b className="block text-ink">{project.name}</b>
                      <span className="text-[0.76rem] text-mute">
                        #{project.id} · {project.priority || 'Standard'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <b className="block text-ink">{project.customer}</b>
                      <span className="text-[0.78rem] text-mute">
                        {project.contactPerson || '—'}
                        {project.businessType ? ` (${project.businessType})` : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {project.owner || 'Unassigned'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={badgeClass(TONE[project.stage])}>
                        {project.stage} ({project.progress}%)
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block font-bold text-ink">
                        {etb(project.budget)}
                      </span>
                      <span className="text-[0.76rem] text-mute">
                        Due {project.due}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[0.78rem] text-mute">
                      {project.requirements || project.designNotes ? (
                        <span className="font-semibold text-ok">
                          ✓ Documented
                        </span>
                      ) : (
                        <span>Pending details</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(project)}
                          className={buttonClass('outline', { small: true })}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          className={buttonClass('outline', { small: true })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openPaper(project)}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-tint px-2.5 py-1 text-[0.78rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                        >
                          Print Paper
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Register / Edit Project Modal */}
      <PortalModal
        open={formOpen}
        title={
          editing
            ? `Edit Project: ${editing.name}`
            : 'Register Project & Gather Requirements'
        }
        subtitle="Capture customer information, functional requirements, and system design details in one place."
        onClose={() => setFormOpen(false)}
      >
        <form className="grid gap-5" onSubmit={(e) => void submitForm(e)}>
          {/* 1. Core Project Details */}
          <div className="rounded-xl border border-line bg-[#f8faff] p-4">
            <h3 className="mb-3 font-display text-[0.95rem] font-bold text-ink">
              1. Project Overview &amp; Schedule
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="m-pn" className="block text-[0.82rem] font-bold">
                  Project Name *
                </label>
                <input
                  id="m-pn"
                  required
                  placeholder="e.g. Multi-Branch Retail Inventory & POS"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="m-pu" className="block text-[0.82rem] font-bold">
                  Customer *
                </label>
                <select
                  id="m-pu"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                >
                  {customers.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                  <option value="__manual__">
                    + Register new customer manually…
                  </option>
                </select>
                {customer === '__manual__' ? (
                  <input
                    type="text"
                    required
                    placeholder="Enter new customer name"
                    value={manualCustomer}
                    onChange={(e) => setManualCustomer(e.target.value)}
                    className="mt-2"
                  />
                ) : null}
              </div>

              <div>
                <label htmlFor="m-po" className="block text-[0.82rem] font-bold">
                  Project Owner
                </label>
                <select
                  id="m-po"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {team.map((member) => (
                    <option key={member.id} value={member.name}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="m-pd" className="block text-[0.82rem] font-bold">
                  Due Date *
                </label>
                <input
                  id="m-pd"
                  type="date"
                  required
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="m-pb" className="block text-[0.82rem] font-bold">
                  Budget (ETB)
                </label>
                <input
                  id="m-pb"
                  type="number"
                  min="0"
                  placeholder="150000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="m-ps" className="block text-[0.82rem] font-bold">
                  Stage
                </label>
                <select
                  id="m-ps"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="m-pp" className="block text-[0.82rem] font-bold">
                  Priority
                </label>
                <select
                  id="m-pp"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {editing ? (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="m-prog"
                    className="block text-[0.82rem] font-bold"
                  >
                    Progress ({progress}%)
                  </label>
                  <input
                    id="m-prog"
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => setProgress(e.target.value)}
                    className="w-full"
                  />
                </div>
              ) : null}
            </div>
          </div>

          {/* 2. Customer Information Gathering */}
          <div className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-3 font-display text-[0.95rem] font-bold text-ink">
              2. Customer Information Gathering
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="m-cp" className="block text-[0.82rem] font-bold">
                  Contact Person / Stakeholder
                </label>
                <input
                  id="m-cp"
                  placeholder="e.g. Ato Dawit Bekele"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="m-bt" className="block text-[0.82rem] font-bold">
                  Business / Industry Type
                </label>
                <input
                  id="m-bt"
                  placeholder="e.g. Retail Chain, Cargo, Clinic"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="m-cph" className="block text-[0.82rem] font-bold">
                  Phone Number
                </label>
                <input
                  id="m-cph"
                  placeholder="+251 9XX XXX XXX"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="m-ce" className="block text-[0.82rem] font-bold">
                  Email Address
                </label>
                <input
                  id="m-ce"
                  type="email"
                  placeholder="client@company.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 3. Requirements & Design Area (Resizable) */}
          <div className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-3 font-display text-[0.95rem] font-bold text-ink">
              3. Requirements &amp; Design Area
            </h3>
            <div className="grid gap-4">
              <div>
                <label
                  htmlFor="m-req"
                  className="block text-[0.82rem] font-bold"
                >
                  Customer Requirements &amp; Functional Scope
                </label>
                <textarea
                  id="m-req"
                  rows={4}
                  placeholder="List requested modules, user roles, branch count, reports, payment integrations, and acceptance criteria..."
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="min-h-[110px] w-full resize-y rounded-xl border border-line p-3 text-[0.88rem]"
                />
              </div>

              <div>
                <label
                  htmlFor="m-des"
                  className="block text-[0.82rem] font-bold"
                >
                  Design, UI/UX &amp; System Architecture Notes
                </label>
                <textarea
                  id="m-des"
                  rows={4}
                  placeholder="Describe UI/UX layout, Figma wireframe links, database schema notes, API endpoints, and deployment plan..."
                  value={designNotes}
                  onChange={(e) => setDesignNotes(e.target.value)}
                  className="min-h-[110px] w-full resize-y rounded-xl border border-line p-3 text-[0.88rem]"
                />
              </div>

              <div>
                <label
                  htmlFor="m-ts"
                  className="block text-[0.82rem] font-bold"
                >
                  Planned Technology Stack
                </label>
                <input
                  id="m-ts"
                  placeholder="Next.js, Node.js, Express, PostgreSQL, Docker"
                  value={techStack}
                  onChange={(e) => setTechStack(e.target.value)}
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="m-del"
                    className="block text-[0.82rem] font-bold"
                  >
                    Delivered / Handover Date
                  </label>
                  <input
                    id="m-del"
                    type="date"
                    value={deliveredDate}
                    onChange={(e) => setDeliveredDate(e.target.value)}
                  />
                </div>
                <div>
                  <label
                    htmlFor="m-pm"
                    className="block text-[0.82rem] font-bold"
                  >
                    Payment Method
                  </label>
                  <input
                    id="m-pm"
                    placeholder="50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-3 rounded-xl border border-line bg-[#f8faff] p-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 text-[0.84rem] font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={onlineAgreementConfirmed}
                    onChange={(e) =>
                      setOnlineAgreementConfirmed(e.target.checked)
                    }
                    className="size-4 accent-brand"
                  />
                  <span>Online Agreement Confirmed</span>
                </label>
                <input
                  type="text"
                  placeholder="Customer Authorized Signer Name"
                  value={customerSignatureName}
                  onChange={(e) => setCustomerSignatureName(e.target.value)}
                  className="rounded-xl border border-line bg-white px-3 py-1.5 text-[0.84rem]"
                />
              </div>
            </div>
          </div>

          {/* 4. Customer Deliverable Checklist (Checkboxes) */}
          <div className="rounded-xl border border-line bg-[#f8faff] p-4">
            <h3 className="mb-1 font-display text-[0.95rem] font-bold text-ink">
              4. Deliverable &amp; Requirement Checkboxes
            </h3>
            <p className="mb-3 text-[0.78rem] text-mute">
              These checkboxes appear on the printable customer paper.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {checklist.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2"
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2 text-[0.84rem] font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() =>
                        setChecklist((prev) =>
                          prev.map((entry, i) =>
                            i === idx
                              ? { ...entry, checked: !entry.checked }
                              : entry,
                          ),
                        )
                      }
                      className="size-4 accent-brand"
                    />
                    <span>{item.label}</span>
                  </label>
                  <button
                    type="button"
                    aria-label="Remove checklist item"
                    onClick={() =>
                      setChecklist((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[0.85rem] font-bold text-mute hover:text-bad"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={newCheckLabel}
                onChange={(e) => setNewCheckLabel(e.target.value)}
                placeholder="Add custom checkbox item (e.g. Barcode Scanner Setup)"
                className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
              />
              <button
                type="button"
                onClick={() => {
                  const label = newCheckLabel.trim();
                  if (!label) return;
                  setChecklist((prev) => [...prev, { label, checked: false }]);
                  setNewCheckLabel('');
                }}
                className={buttonClass('outline', { small: true })}
              >
                + Add Box
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className={buttonClass('outline')}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className={buttonClass('primary')}
            >
              <Icon name="plus" />
              {editing ? 'Save Project Changes' : 'Register Project'}
            </button>
          </div>
        </form>
      </PortalModal>

      {/* View Project Modal */}
      <PortalModal
        open={Boolean(viewing)}
        title={viewing ? viewing.name : 'Project Details'}
        subtitle={
          viewing
            ? `${viewing.customer} · ${viewing.stage} (${viewing.progress}%)`
            : undefined
        }
        onClose={() => setViewing(null)}
      >
        {viewing ? (
          <div className="grid gap-4 text-[0.9rem]">
            <div className="grid gap-3 rounded-xl border border-line bg-[#f8faff] p-4 sm:grid-cols-3">
              <div>
                <span className="block text-[0.74rem] font-bold uppercase text-mute">
                  Owner
                </span>
                <b>{viewing.owner || 'Unassigned'}</b>
              </div>
              <div>
                <span className="block text-[0.74rem] font-bold uppercase text-mute">
                  Due Date &amp; Priority
                </span>
                <b>
                  {viewing.due} · {viewing.priority || 'Standard'}
                </b>
              </div>
              <div>
                <span className="block text-[0.74rem] font-bold uppercase text-mute">
                  Budget
                </span>
                <b>{etb(viewing.budget)}</b>
              </div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <h4 className="mb-2 font-bold text-ink">
                Customer Information
              </h4>
              <div className="grid gap-2 text-[0.86rem] sm:grid-cols-2">
                <div>
                  <span className="text-mute">Contact: </span>
                  <b>{viewing.contactPerson || '—'}</b>
                </div>
                <div>
                  <span className="text-mute">Industry: </span>
                  <b>{viewing.businessType || '—'}</b>
                </div>
                <div>
                  <span className="text-mute">Phone: </span>
                  <b>{viewing.contactPhone || '—'}</b>
                </div>
                <div>
                  <span className="text-mute">Email: </span>
                  <b>{viewing.contactEmail || '—'}</b>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <h4 className="mb-1.5 font-bold text-ink">
                Requirements &amp; Scope
              </h4>
              <p className="whitespace-pre-wrap text-[0.86rem] text-mute">
                {viewing.requirements || 'No requirements recorded yet.'}
              </p>
            </div>

            <div className="rounded-xl border border-line p-4">
              <h4 className="mb-1.5 font-bold text-ink">
                Design &amp; Architecture Notes
              </h4>
              <p className="whitespace-pre-wrap text-[0.86rem] text-mute">
                {viewing.designNotes || 'No design notes recorded yet.'}
              </p>
              {viewing.techStack ? (
                <p className="mt-2 text-[0.82rem] font-bold text-brand">
                  Stack: {viewing.techStack}
                </p>
              ) : null}
            </div>

            <div className="flex justify-end gap-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={() => setViewing(null)}
                className={buttonClass('outline')}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  openPaper(target);
                }}
                className={buttonClass('outline')}
              >
                Print Paper
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  openEdit(target);
                }}
                className={buttonClass('primary')}
              >
                Edit Project
              </button>
            </div>
          </div>
        ) : null}
      </PortalModal>

      {/* Printable Customer Paper Modal */}
      <PortalModal
        open={Boolean(printing)}
        title="Printable Customer Requirement & Deliverable Paper"
        subtitle="Check boxes, save, print to PDF/paper, or copy to send directly to the customer."
        onClose={() => setPrinting(null)}
      >
        {printing ? (
          <div className="grid gap-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-[#f8faff] p-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () =>
                        portalApi.updateProject(printing.id, {
                          checklist: paperChecklist,
                          deliveredDate: paperDeliveredDate,
                          paymentMethod: paperPaymentMethod,
                          onlineAgreementConfirmed: paperOnlineConfirmed,
                          customerSignatureName: paperSignatureName,
                        }),
                      'Agreement & checklist saved',
                    )
                  }
                  className={buttonClass('outline', { small: true })}
                >
                  Save Paper &amp; Agreement
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const summary = [
                      `HIBRET SOFTWARE SOLUTIONS - OFFICIAL PROJECT & AGREEMENT SHEET`,
                      `Ref: #PRJ-${printing.id} | Date: ${today}`,
                      `Project: ${printing.name}`,
                      `Customer: ${printing.customer}${
                        printing.contactPerson
                          ? ` (${printing.contactPerson})`
                          : ''
                      }`,
                      `Stage: ${printing.stage} (${printing.progress}%) | Due: ${printing.due} | Delivered Date: ${paperDeliveredDate || printing.due}`,
                      `Budget: ${etb(printing.budget)} | Payment Method: ${paperPaymentMethod}`,
                      `Online Agreement: ${paperOnlineConfirmed ? `CONFIRMED (${paperSignatureName || printing.contactPerson || printing.customer})` : 'Pending Confirmation'}`,
                      ``,
                      `CHECKLIST:`,
                      ...paperChecklist.map(
                        (item) =>
                          `${item.checked ? '[x]' : '[ ]'} ${item.label}`,
                      ),
                      ``,
                      `REQUIREMENTS:`,
                      printing.requirements || 'As agreed.',
                      ``,
                      `DESIGN & ARCHITECTURE:`,
                      printing.designNotes || 'Standard Hibret architecture.',
                    ].join('\n');
                    void navigator.clipboard?.writeText(summary);
                    toast('Copied official agreement summary');
                  }}
                  className={buttonClass('outline', { small: true })}
                >
                  Copy for Customer
                </button>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className={buttonClass('primary', { small: true })}
              >
                Print / Save PDF
              </button>
            </div>

            {/* Paper Controls (Editable before print, hidden on print) */}
            <div className="no-print grid gap-3 rounded-xl border border-line bg-white p-3 text-[0.82rem] sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-bold text-mute">
                  Delivered / Handover Date
                </label>
                <input
                  type="date"
                  value={paperDeliveredDate}
                  onChange={(e) => setPaperDeliveredDate(e.target.value)}
                  className="w-full rounded-lg border border-line px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-mute">
                  Payment Method
                </label>
                <input
                  type="text"
                  value={paperPaymentMethod}
                  onChange={(e) => setPaperPaymentMethod(e.target.value)}
                  className="w-full rounded-lg border border-line px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-mute">
                  Customer Online Signer
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={paperOnlineConfirmed}
                    onChange={(e) => setPaperOnlineConfirmed(e.target.checked)}
                    title="Online Agreement Confirmed"
                    className="size-4 accent-brand"
                  />
                  <input
                    type="text"
                    placeholder="Signer full name"
                    value={paperSignatureName}
                    onChange={(e) => setPaperSignatureName(e.target.value)}
                    className="w-full rounded-lg border border-line px-2.5 py-1.5"
                  />
                </div>
              </div>
            </div>

            <div
              id="printable-customer-paper"
              className="rounded-xl border border-line bg-white p-6 text-ink"
            >
              {/* Official Brand Letterhead Header */}
              <div className="relative overflow-hidden rounded-xl border border-brand/20 bg-gradient-to-r from-[#0e1a30] via-[#172b56] to-[#1e3a8a] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="grid size-14 flex-none place-items-center rounded-2xl bg-gradient-to-br from-[#2f5bff] to-[#078930] shadow-lg ring-2 ring-white/25">
                      <span className="font-display text-[1.75rem] font-black tracking-tight text-white">
                        H
                      </span>
                    </div>
                    <div>
                      <div className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[#93c5fd]">
                        Official Project &amp; Agreement Document
                      </div>
                      <h2 className="font-display text-[1.4rem] font-extrabold tracking-tight text-white">
                        HIBRET SOFTWARE SOLUTIONS
                      </h2>
                      <p className="text-[0.78rem] text-slate-300">
                        Build. Integrate. Support. Train. · Addis Ababa, Ethiopia
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-right text-[0.76rem] text-slate-200">
                    <div>
                      <strong className="text-white">Doc Ref:</strong> #PRJ-
                      {printing.id}
                    </div>
                    <div>
                      <strong className="text-white">Issued:</strong> {today}
                    </div>
                    <div>
                      <strong className="text-white">Delivered Date:</strong>{' '}
                      {paperDeliveredDate || printing.due}
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer, Payment & Delivery Summary */}
              <div className="mt-4 grid gap-3 rounded-xl border border-line bg-[#f8faff] p-4 text-[0.83rem] sm:grid-cols-3">
                <div>
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Customer / Organization
                  </span>
                  <b className="text-ink">{printing.customer}</b>
                  {printing.businessType ? (
                    <span className="block text-[0.76rem] text-mute">
                      Industry: {printing.businessType}
                    </span>
                  ) : null}
                </div>
                <div>
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Contact Person
                  </span>
                  <b className="text-ink">{printing.contactPerson || '—'}</b>
                  <span className="block text-[0.76rem] text-mute">
                    {[printing.contactPhone, printing.contactEmail]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Project &amp; Stage
                  </span>
                  <b className="text-ink">{printing.name}</b>
                  <span className="block text-[0.76rem] text-mute">
                    {printing.stage} ({printing.progress}%) · Due {printing.due}
                  </span>
                </div>
                <div>
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Total Budget
                  </span>
                  <b className="text-ink">{etb(printing.budget)}</b>
                </div>
                <div>
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Payment Method
                  </span>
                  <b className="text-ink">
                    {paperPaymentMethod ||
                      '50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)'}
                  </b>
                </div>
                <div>
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Delivered / Handover Date
                  </span>
                  <b className="text-ink">
                    {paperDeliveredDate || printing.due}
                  </b>
                </div>
              </div>

              {/* Deliverable Checkboxes */}
              <div className="mt-5">
                <h3 className="mb-2.5 font-display text-[0.95rem] font-bold uppercase tracking-wide text-ink">
                  Deliverables &amp; Scope Checklist
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {paperChecklist.map((item, idx) => (
                    <label
                      key={`${item.label}-${idx}`}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line px-3 py-2 text-[0.84rem]"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() =>
                          setPaperChecklist((prev) =>
                            prev.map((entry, i) =>
                              i === idx
                                ? { ...entry, checked: !entry.checked }
                                : entry,
                            ),
                          )
                        }
                        className="mt-0.5 size-4 flex-none accent-brand"
                      />
                      <span
                        className={
                          item.checked
                            ? 'font-bold text-ink'
                            : 'font-medium text-ink'
                        }
                      >
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Requirements & Design Notes */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-line p-3">
                  <h4 className="mb-1 text-[0.8rem] font-extrabold uppercase text-mute">
                    Customer Requirements
                  </h4>
                  <p className="whitespace-pre-wrap text-[0.82rem] leading-relaxed text-ink">
                    {printing.requirements || 'As discussed and agreed.'}
                  </p>
                </div>
                <div className="rounded-lg border border-line p-3">
                  <h4 className="mb-1 text-[0.8rem] font-extrabold uppercase text-mute">
                    Design &amp; Tech Stack
                  </h4>
                  <p className="whitespace-pre-wrap text-[0.82rem] leading-relaxed text-ink">
                    {printing.designNotes || 'Standard Hibret UI/UX & API.'}
                  </p>
                  {printing.techStack ? (
                    <p className="mt-1.5 text-[0.78rem] font-bold text-brand">
                      Stack: {printing.techStack}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Online Agreement Confirmation + Signatures + Official Company Stamp */}
              <div className="mt-6 rounded-xl border border-line bg-[#f8faff] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <label className="flex cursor-pointer items-center gap-2 text-[0.86rem] font-bold text-ink">
                    <input
                      type="checkbox"
                      checked={paperOnlineConfirmed}
                      onChange={(e) =>
                        setPaperOnlineConfirmed(e.target.checked)
                      }
                      className="size-4 accent-brand"
                    />
                    <span>
                      Online Agreement Confirmed &amp; Accepted by Customer
                    </span>
                  </label>
                  <span
                    className={`rounded-full px-3 py-0.5 text-[0.74rem] font-extrabold ${
                      paperOnlineConfirmed
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {paperOnlineConfirmed
                      ? '✓ Confirmed Online'
                      : 'Pending Signature'}
                  </span>
                </div>

                <div className="mt-5 grid items-end gap-6 text-[0.8rem] text-mute sm:grid-cols-[1fr_auto_1fr]">
                  <div>
                    <div className="flex h-10 items-end border-b border-ink/40 pb-1 font-display text-[1rem] italic text-brand">
                      {paperOnlineConfirmed
                        ? paperSignatureName ||
                          printing.contactPerson ||
                          printing.customer
                        : ''}
                    </div>
                    <p className="mt-1.5 font-bold text-ink">
                      Customer Approval &amp; Digital Signature
                    </p>
                    <p>
                      {paperSignatureName ||
                        printing.contactPerson ||
                        printing.customer}{' '}
                      · Date: {paperOnlineConfirmed ? today : '____ / ____ / 20____'}
                    </p>
                  </div>

                  {/* Official Hibret Software Solutions Stamp (Default SVG Seal) */}
                  <div className="flex justify-center">
                    <svg
                      viewBox="0 0 140 140"
                      className="size-28 -rotate-6 text-[#1e3a8a] opacity-90"
                      aria-label="Hibret Software Solutions Official Company Stamp"
                    >
                      <circle
                        cx="70"
                        cy="70"
                        r="64"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.2"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r="56"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeDasharray="3 2"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r="38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <defs>
                        <path
                          id="hibret-stamp-top"
                          d="M 22,70 A 48,48 0 1,1 118,70"
                        />
                        <path
                          id="hibret-stamp-bot"
                          d="M 118,74 A 48,48 0 1,1 22,74"
                        />
                      </defs>
                      <text
                        fill="currentColor"
                        fontSize="9.2"
                        fontWeight="800"
                        letterSpacing="1.3"
                      >
                        <textPath
                          href="#hibret-stamp-top"
                          startOffset="50%"
                          textAnchor="middle"
                        >
                          HIBRET SOFTWARE SOLUTIONS
                        </textPath>
                      </text>
                      <text
                        fill="currentColor"
                        fontSize="8.2"
                        fontWeight="700"
                        letterSpacing="1.1"
                      >
                        <textPath
                          href="#hibret-stamp-bot"
                          startOffset="50%"
                          textAnchor="middle"
                        >
                          ★ ADDIS ABABA, ETHIOPIA ★
                        </textPath>
                      </text>
                      <text
                        x="70"
                        y="66"
                        textAnchor="middle"
                        fill="currentColor"
                        fontSize="10"
                        fontWeight="900"
                      >
                        OFFICIAL
                      </text>
                      <text
                        x="70"
                        y="79"
                        textAnchor="middle"
                        fill="#078930"
                        fontSize="10"
                        fontWeight="900"
                      >
                        APPROVED
                      </text>
                    </svg>
                  </div>

                  <div>
                    <div className="flex h-10 items-end border-b border-ink/40 pb-1 font-display text-[1rem] italic text-ink">
                      {printing.owner || 'Hibret Co-Founder'}
                    </div>
                    <p className="mt-1.5 font-bold text-ink">
                      Hibret Software Solutions (Authorized)
                    </p>
                    <p>
                      {printing.owner || 'Co-Founder'} · Date: {today}
                    </p>
                  </div>
                </div>
              </div>

              {/* Official Document Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 pt-3 text-[0.72rem] text-mute">
                <span>
                  <strong className="text-ink">Hibret Software Solutions</strong>{' '}
                  · Addis Ababa, Ethiopia · Tel: 0920 267 834 · Email:
                  tibe13d2144@gmail.com
                </span>
                <span>
                  Doc #PRJ-{printing.id} · Official Stamped Agreement
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </PortalModal>
    </div>
  );
}
