'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { addDaysIso, etb, plural, STAGES, TONE } from '@/lib/portal';
import { badgeClass, buttonClass } from '@/lib/ui';
import type { Project, ViewProps } from '@/lib/types';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

const PRIORITIES = ['Standard', 'High', 'Urgent'];

export function ProjectsView({ state, today, busy, run }: ViewProps) {
  const { customers, team, projects } = state.data;
  const firstCustomer = customers[0]?.name ?? '';
  const firstOwner = team[0]?.name ?? '';

  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [layout, setLayout] = useState<'both' | 'board' | 'table'>('both');

  // Add / Edit Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [viewing, setViewing] = useState<Project | null>(null);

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
    setFormOpen(true);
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
    </div>
  );
}
