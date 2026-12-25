'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { buttonClass } from '@/lib/ui';
import type {
  PersonalNote,
  PersonalNoteTask,
  ViewProps,
} from '@/lib/types';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

type PlanType = PersonalNote['planType'];
type PriorityType = PersonalNote['priority'];
type ColorType = PersonalNote['color'];

const PLAN_TYPES: PlanType[] = [
  'Daily',
  'Weekly',
  'Team Activity',
  'Reading & Books',
  'Idea / Memo',
];

const PRIORITIES: PriorityType[] = ['Normal', 'High', 'Urgent'];

const COLOR_STYLES: Record<
  ColorType,
  { border: string; accent: string; badge: string; label: string }
> = {
  blue: {
    border: 'border-blue-200',
    accent: 'bg-[#2f5bff]',
    badge: 'bg-blue-50 text-brand',
    label: 'Hibret Blue',
  },
  emerald: {
    border: 'border-emerald-200',
    accent: 'bg-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700',
    label: 'Emerald',
  },
  amber: {
    border: 'border-amber-200',
    accent: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800',
    label: 'Amber',
  },
  purple: {
    border: 'border-purple-200',
    accent: 'bg-purple-600',
    badge: 'bg-purple-50 text-purple-700',
    label: 'Purple',
  },
};

export function NotebookView({ state, today, busy, run }: ViewProps) {
  const notes = state.data.notebook ?? [];
  const { user } = state;

  const [filterType, setFilterType] = useState<'All' | PlanType | 'Pinned'>(
    'All',
  );
  const [viewMode, setViewMode] = useState<'cards' | 'agenda'>('cards');
  const [inlineDrafts, setInlineDrafts] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PersonalNote | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [planType, setPlanType] = useState<PlanType>('Daily');
  const [source, setSource] = useState('');
  const [keyTakeaway, setKeyTakeaway] = useState('');
  const [targetDate, setTargetDate] = useState(today);
  const [priority, setPriority] = useState<PriorityType>('Normal');
  const [color, setColor] = useState<ColorType>('blue');
  const [pinned, setPinned] = useState(false);
  const [tasks, setTasks] = useState<PersonalNoteTask[]>([]);
  const [newTask, setNewTask] = useState('');

  // Quick-capture bar for instant Reading Notes & New Ideas
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickType, setQuickType] = useState<'Reading & Books' | 'Idea / Memo'>('Reading & Books');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSource, setQuickSource] = useState('');
  const [quickTakeaway, setQuickTakeaway] = useState('');

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setContent('');
    setPlanType('Daily');
    setSource('');
    setKeyTakeaway('');
    setTargetDate(today);
    setPriority('Normal');
    setColor('blue');
    setPinned(false);
    setTasks([]);
    setNewTask('');
  };

  const openNew = (presetType: PlanType = 'Daily') => {
    resetForm();
    setPlanType(presetType);
    if (presetType === 'Reading & Books') setColor('amber');
    else if (presetType === 'Idea / Memo') setColor('purple');
    setModalOpen(true);
  };

  const openEdit = (note: PersonalNote) => {
    setEditing(note);
    setTitle(note.title);
    setContent(note.content);
    setPlanType(note.planType);
    setSource(note.source ?? '');
    setKeyTakeaway(note.keyTakeaway ?? '');
    setTargetDate(note.targetDate || today);
    setPriority(note.priority);
    setColor(note.color);
    setPinned(note.pinned);
    setTasks(note.tasks.map((t) => ({ ...t })));
    setNewTask('');
    setModalOpen(true);
  };

  const visibleNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      .filter((note) => {
        if (filterType === 'Pinned' && !note.pinned) return false;
        if (
          filterType !== 'All' &&
          filterType !== 'Pinned' &&
          note.planType !== filterType
        ) {
          return false;
        }
        if (!q) return true;
        return `${note.title} ${note.content} ${note.source ?? ''} ${note.keyTakeaway ?? ''} ${note.planType} ${note.targetDate} ${note.tasks
          .map((t) => t.label)
          .join(' ')}`
          .toLowerCase()
          .includes(q);
      });
  }, [notes, filterType, query]);

  const dailyCount = notes.filter(
    (n) => n.planType === 'Daily' && n.targetDate === today,
  ).length;
  const weeklyCount = notes.filter((n) => n.planType === 'Weekly').length;
  const totalTasks = notes.reduce((sum, n) => sum + n.tasks.length, 0);
  const doneTasks = notes.reduce(
    (sum, n) => sum + n.tasks.filter((t) => t.done).length,
    0,
  );
  const overallProgress =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const pinnedCount = notes.filter((n) => n.pinned).length;

  const loadStarterExamples = () => {
    void run(
      () => portalApi.addExampleNotes(),
      'Added 3 example plans to your notebook',
    );
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    await run(async () => {
      const payload = {
        title: title.trim(),
        content,
        planType,
        source: source.trim(),
        keyTakeaway: keyTakeaway.trim(),
        targetDate,
        priority,
        color,
        tasks,
        pinned,
      };
      if (editing) {
        return portalApi.updatePersonalNote(editing.id, payload);
      }
      return portalApi.addPersonalNote(payload);
    }, editing ? 'Notebook updated' : 'Note added to your private notebook');
    setModalOpen(false);
    resetForm();
  };

  const submitQuickCapture = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!quickTitle.trim()) return;
    await run(
      () =>
        portalApi.addPersonalNote({
          title: quickTitle.trim(),
          content: '',
          planType: quickType,
          source: quickSource.trim(),
          keyTakeaway: quickTakeaway.trim(),
          targetDate: today,
          priority: 'Normal',
          color: quickType === 'Reading & Books' ? 'amber' : 'purple',
          tasks: [],
          pinned: false,
        }),
      quickType === 'Reading & Books'
        ? 'Reading note saved to your private notebook'
        : 'New idea saved to your private notebook',
    );
    setQuickTitle('');
    setQuickSource('');
    setQuickTakeaway('');
    setQuickOpen(false);
  };

  const toggleTaskInline = (note: PersonalNote, taskIdx: number) => {
    const nextTasks = note.tasks.map((t, i) =>
      i === taskIdx ? { ...t, done: !t.done } : t,
    );
    const doneNow = nextTasks.filter((t) => t.done).length;
    const allDone = nextTasks.length > 0 && doneNow === nextTasks.length;
    void run(
      () =>
        portalApi.updatePersonalNote(note.id, {
          title: note.title,
          content: note.content,
          planType: note.planType,
          source: note.source,
          keyTakeaway: note.keyTakeaway,
          targetDate: note.targetDate,
          priority: note.priority,
          color: note.color,
          tasks: nextTasks,
          pinned: note.pinned,
        }),
      allDone
        ? `Goal achieved! "${note.title}" is 100% completed`
        : `Progress updated (${doneNow}/${nextTasks.length} done)`,
    );
  };

  const togglePinInline = (note: PersonalNote) => {
    void run(
      () =>
        portalApi.updatePersonalNote(note.id, {
          title: note.title,
          content: note.content,
          planType: note.planType,
          source: note.source,
          keyTakeaway: note.keyTakeaway,
          targetDate: note.targetDate,
          priority: note.priority,
          color: note.color,
          tasks: note.tasks,
          pinned: !note.pinned,
        }),
      note.pinned ? 'Note unpinned' : 'Note pinned',
    );
  };

  return (
    <div className="grid gap-5">
      {/* Header & Privacy Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[1.7rem] font-bold text-ink">
              My Private Notebook
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[0.74rem] font-bold text-emerald-800">
              <Icon name="shield-check" />
              Private to {user.name} only
            </span>
          </div>
          <p className="mt-0.5 text-mute">
            Plan your daily &amp; weekly goals, team activities, and private
            notes. Other team members cannot view or edit your notebook.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setQuickOpen((prev) => !prev)}
            disabled={busy}
            className={buttonClass('outline')}
          >
            <Icon name="book-open" />
            {quickOpen ? 'Close Quick Capture' : 'Quick Reading / Idea'}
          </button>
          <button
            type="button"
            onClick={loadStarterExamples}
            disabled={busy}
            className={buttonClass('outline')}
          >
            + Add 3 Example Ideas
          </button>
          <button
            type="button"
            onClick={() => openNew('Daily')}
            disabled={busy}
            className={buttonClass('primary')}
          >
            <Icon name="plus" />
            New Note / Plan
          </button>
        </div>
      </div>

      {/* Quick Capture Reading Notes & New Ideas */}
      {quickOpen ? (
        <form
          onSubmit={(e) => void submitQuickCapture(e)}
          className="rounded-[18px] border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-purple-50/50 p-4 shadow-[0_10px_28px_rgba(14,26,48,0.06)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Icon name="book-open" />
              </span>
              <div>
                <h2 className="font-display text-[1rem] font-bold text-ink">
                  Quick Capture: Reading Note or New Idea
                </h2>
                <p className="text-[0.78rem] text-mute">
                  Save insights from books, articles, or sudden ideas in seconds.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
              {(['Reading & Books', 'Idea / Memo'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setQuickType(kind)}
                  className={`rounded-lg px-3 py-1 text-[0.78rem] font-bold transition ${
                    quickType === kind
                      ? 'bg-brand text-white shadow-xs'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label className="block text-[0.76rem] font-bold text-ink mb-1">
                {quickType === 'Reading & Books' ? 'Topic / Chapter *' : 'Idea Title *'}
              </label>
              <input
                type="text"
                required
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder={
                  quickType === 'Reading & Books'
                    ? 'e.g. Zero to One — Monopoly Strategy'
                    : 'e.g. Automated Referral Tier for Partners'
                }
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.85rem]"
              />
            </div>
            <div>
              <label className="block text-[0.76rem] font-bold text-ink mb-1">
                Source (Book / Article / Inspiration)
              </label>
              <input
                type="text"
                value={quickSource}
                onChange={(e) => setQuickSource(e.target.value)}
                placeholder="e.g. Book by Peter Thiel, Blog, Customer Call"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.85rem]"
              />
            </div>
            <div>
              <label className="block text-[0.76rem] font-bold text-ink mb-1">
                Key Takeaway / Core Insight
              </label>
              <input
                type="text"
                value={quickTakeaway}
                onChange={(e) => setQuickTakeaway(e.target.value)}
                placeholder="What is the #1 lesson or action?"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.85rem]"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className={buttonClass('outline', { small: true })}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className={buttonClass('primary', { small: true })}
            >
              <Icon name="plus" />
              Save to Notebook
            </button>
          </div>
        </form>
      ) : null}

      {/* KPI Strip */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.74rem] font-bold uppercase tracking-wider text-mute">
            Today&apos;s Plans ({today})
          </span>
          <b className="mt-1 block font-display text-[1.55rem] font-extrabold text-brand">
            {dailyCount}
          </b>
        </div>
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.74rem] font-bold uppercase tracking-wider text-mute">
            Weekly Plans
          </span>
          <b className="mt-1 block font-display text-[1.55rem] font-extrabold text-ink">
            {weeklyCount}
          </b>
        </div>
        <div className="rounded-[14px] border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[0.74rem] font-bold uppercase tracking-wider text-mute">
              Achievement Progress
            </span>
            <span className="text-[0.76rem] font-extrabold text-emerald-700">
              {doneTasks}/{totalTasks}
            </span>
          </div>
          <b className="mt-1 block font-display text-[1.55rem] font-extrabold text-emerald-600">
            {overallProgress}%
          </b>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e6eaf3]">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-[#2f5bff] to-emerald-500 transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
        <div className="rounded-[14px] border border-line bg-white p-4">
          <span className="text-[0.74rem] font-bold uppercase tracking-wider text-mute">
            Pinned Notes
          </span>
          <b className="mt-1 block font-display text-[1.55rem] font-extrabold text-emerald-600">
            {pinnedCount}
          </b>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...PLAN_TYPES, 'Pinned'] as const).map((tab) => {
            const active = filterType === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={`rounded-xl px-3 py-1.5 text-[0.82rem] font-bold transition ${
                  active
                    ? 'bg-brand text-white shadow-xs'
                    : 'bg-page text-mute hover:text-ink'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 max-w-[280px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute">
              <Icon name="search" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your private notes..."
              className="w-full rounded-xl border border-line bg-page py-2 pl-9 pr-3 text-[0.85rem] font-semibold text-ink focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-line bg-page p-1">
            {(['cards', 'agenda'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-lg px-2.5 py-1 text-[0.78rem] font-bold capitalize transition ${
                  viewMode === mode
                    ? 'bg-brand text-white shadow-xs'
                    : 'text-mute hover:text-ink'
                }`}
              >
                {mode === 'cards' ? 'Cards' : 'Agenda List'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notes Grid */}
      {visibleNotes.length === 0 ? (
        <div className="rounded-[18px] border border-dashed border-line bg-white px-6 py-12 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-tint text-brand">
            <Icon name="book-open" />
          </div>
          <h3 className="mt-3 font-display text-[1.1rem] font-bold text-ink">
            Your private notebook is ready
          </h3>
          <p className="mx-auto mt-1 max-w-[44ch] text-[0.88rem] text-mute">
            Record your daily plan, weekly targets, or team coordination notes.
            Only <b>{user.email}</b> can see these entries.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => openNew('Daily')}
              className={buttonClass('primary')}
            >
              <Icon name="plus" />
              Add Daily Plan
            </button>
            <button
              type="button"
              onClick={() => openNew('Weekly')}
              className={buttonClass('outline')}
            >
              + Add Weekly Plan
            </button>
          </div>
        </div>
      ) : (
        <div
          className={
            viewMode === 'agenda'
              ? 'grid gap-3.5'
              : 'grid gap-4 md:grid-cols-2 xl:grid-cols-3'
          }
        >
          {visibleNotes.map((note) => {
            const theme = COLOR_STYLES[note.color] ?? COLOR_STYLES.blue;
            const doneCount = note.tasks.filter((t) => t.done).length;
            return (
              <article
                key={note.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-[18px] border ${theme.border} bg-white p-5 shadow-[0_6px_20px_rgba(14,26,48,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(14,26,48,0.08)]`}
              >
                <span className={`absolute inset-x-0 top-0 h-1 ${theme.accent}`} />

                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-extrabold ${theme.badge}`}
                      >
                        {note.planType}
                      </span>
                      {note.priority !== 'Normal' ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[0.7rem] font-extrabold ${
                            note.priority === 'Urgent'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {note.priority}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-[0.76rem] font-semibold text-mute">
                      {note.targetDate}
                    </span>
                  </div>

                  <h3 className="font-display text-[1.06rem] font-bold text-ink">
                    {note.pinned ? '📌 ' : ''}
                    {note.title}
                  </h3>

                  {note.source ? (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[0.76rem] font-semibold text-amber-900">
                      <Icon name="book-open" />
                      <span>Source: {note.source}</span>
                    </div>
                  ) : null}

                  {note.keyTakeaway ? (
                    <div className="mt-2.5 rounded-xl border-l-4 border-brand bg-[#f4f7ff] px-3 py-2 text-[0.83rem] font-medium text-ink">
                      <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-brand mb-0.5">
                        Key Idea / Takeaway
                      </span>
                      {note.keyTakeaway}
                    </div>
                  ) : null}

                  {note.content ? (
                    <p className="mt-2 whitespace-pre-wrap text-[0.86rem] leading-relaxed text-mute">
                      {note.content}
                    </p>
                  ) : null}

                  {note.tasks.length > 0 ? (
                    <div className="mt-3.5 rounded-xl border border-line bg-[#f8faff] p-3">
                      {(() => {
                        const pct = Math.round(
                          (doneCount / note.tasks.length) * 100,
                        );
                        const achieved = pct === 100;
                        return (
                          <>
                            <div className="mb-1.5 flex items-center justify-between text-[0.74rem] font-bold">
                              <span className="text-mute">
                                Progress ({doneCount}/{note.tasks.length})
                              </span>
                              <span
                                className={
                                  achieved
                                    ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700'
                                    : 'text-brand'
                                }
                              >
                                {achieved ? '✓ Achieved 100%' : `${pct}%`}
                              </span>
                            </div>
                            <div className="mb-2.5 h-2 overflow-hidden rounded-full bg-[#e6eaf3]">
                              <span
                                className={`block h-full rounded-full transition-all duration-300 ${
                                  achieved ? 'bg-emerald-500' : 'bg-brand'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </>
                        );
                      })()}
                      <div className="grid gap-1.5">
                        {note.tasks.map((task, idx) => (
                          <label
                            key={`${task.label}-${idx}`}
                            className="flex cursor-pointer items-start gap-2 text-[0.83rem]"
                          >
                            <input
                              type="checkbox"
                              checked={task.done}
                              disabled={busy}
                              onChange={() => toggleTaskInline(note, idx)}
                              className="mt-0.5 size-4 flex-none accent-brand"
                            />
                            <span
                              className={
                                task.done
                                  ? 'text-mute line-through'
                                  : 'font-medium text-ink'
                              }
                            >
                              {task.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {note.tasks.length === 0 &&
                  note.content
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean).length >= 2 ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        const extracted = note.content
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean)
                          .slice(0, 20)
                          .map((label) => ({ label, done: false }));
                        void run(
                          () =>
                            portalApi.updatePersonalNote(note.id, {
                              title: note.title,
                              content: '',
                              planType: note.planType,
                              source: note.source,
                              keyTakeaway: note.keyTakeaway,
                              targetDate: note.targetDate,
                              priority: note.priority,
                              color: note.color,
                              tasks: extracted,
                              pinned: note.pinned,
                            }),
                          `Converted ${extracted.length} lines into checkboxes`,
                        );
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-tint px-3 py-1.5 text-[0.76rem] font-bold text-brand transition hover:bg-brand hover:text-white"
                    >
                      ✓ Turn lines into Checkboxes
                    </button>
                  ) : null}

                  {/* Quick inline add checkbox step */}
                  <div className="mt-3 flex gap-1.5">
                    <input
                      type="text"
                      value={inlineDrafts[note.id] ?? ''}
                      onChange={(e) =>
                        setInlineDrafts((prev) => ({
                          ...prev,
                          [note.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        e.preventDefault();
                        const label = (inlineDrafts[note.id] ?? '').trim();
                        if (!label || busy) return;
                        const nextTasks = [...note.tasks, { label, done: false }];
                        setInlineDrafts((prev) => ({ ...prev, [note.id]: '' }));
                        void run(
                          () =>
                            portalApi.updatePersonalNote(note.id, {
                              title: note.title,
                              content: note.content,
                              planType: note.planType,
                              source: note.source,
                              keyTakeaway: note.keyTakeaway,
                              targetDate: note.targetDate,
                              priority: note.priority,
                              color: note.color,
                              tasks: nextTasks,
                              pinned: note.pinned,
                            }),
                          'Checkbox step added',
                        );
                      }}
                      placeholder="+ Add checkbox step..."
                      className="min-w-0 flex-1 rounded-lg border border-line bg-page px-2.5 py-1 text-[0.78rem] text-ink placeholder:text-mute focus:border-brand focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={busy || !(inlineDrafts[note.id] ?? '').trim()}
                      onClick={() => {
                        const label = (inlineDrafts[note.id] ?? '').trim();
                        if (!label) return;
                        const nextTasks = [...note.tasks, { label, done: false }];
                        setInlineDrafts((prev) => ({ ...prev, [note.id]: '' }));
                        void run(
                          () =>
                            portalApi.updatePersonalNote(note.id, {
                              title: note.title,
                              content: note.content,
                              planType: note.planType,
                              source: note.source,
                              keyTakeaway: note.keyTakeaway,
                              targetDate: note.targetDate,
                              priority: note.priority,
                              color: note.color,
                              tasks: nextTasks,
                              pinned: note.pinned,
                            }),
                          'Checkbox step added',
                        );
                      }}
                      className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.76rem] font-bold text-ink transition hover:border-brand hover:text-brand disabled:opacity-40"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => togglePinInline(note)}
                    className="rounded-lg border border-line bg-page px-2.5 py-1 text-[0.76rem] font-bold text-mute transition hover:border-brand hover:text-brand"
                  >
                    {note.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(note)}
                      className={buttonClass('outline', { small: true })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => portalApi.removePersonalNote(note.id),
                          'Note removed',
                        )
                      }
                      className={buttonClass('danger', { small: true })}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Note Modal */}
      <PortalModal
        open={modalOpen}
        title={editing ? 'Edit Private Note' : 'New Private Note / Activity Plan'}
        subtitle={`Private to ${user.name} (${user.email}) — invisible to other users.`}
        onClose={() => setModalOpen(false)}
      >
        <form className="grid gap-4" onSubmit={(e) => void submit(e)}>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="nb-title" className="block text-[0.82rem] font-bold">
                Title *
              </label>
              <input
                id="nb-title"
                required
                placeholder="e.g. Weekly Engineering & Client Follow-Up Plan"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="nb-type" className="block text-[0.82rem] font-bold">
                Plan Type
              </label>
              <select
                id="nb-type"
                value={planType}
                onChange={(e) => setPlanType(e.target.value as PlanType)}
              >
                {PLAN_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="nb-date" className="block text-[0.82rem] font-bold">
                Target Date
              </label>
              <input
                id="nb-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="nb-prio" className="block text-[0.82rem] font-bold">
                Priority
              </label>
              <select
                id="nb-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityType)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="nb-color" className="block text-[0.82rem] font-bold">
                Card Accent Color
              </label>
              <select
                id="nb-color"
                value={color}
                onChange={(e) => setColor(e.target.value as ColorType)}
              >
                {(Object.keys(COLOR_STYLES) as ColorType[]).map((c) => (
                  <option key={c} value={c}>
                    {COLOR_STYLES[c].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="grid gap-3.5 sm:grid-cols-2 mb-3.5">
              <div>
                <label htmlFor="nb-source" className="block text-[0.82rem] font-bold">
                  Source (Book / Article / Link)
                </label>
                <input
                  id="nb-source"
                  placeholder="e.g. Clean Architecture, Blog, Podcast"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="nb-takeaway" className="block text-[0.82rem] font-bold">
                  Key Idea / Takeaway
                </label>
                <input
                  id="nb-takeaway"
                  placeholder="Main lesson or new idea to apply"
                  value={keyTakeaway}
                  onChange={(e) => setKeyTakeaway(e.target.value)}
                />
              </div>
            </div>
            <label htmlFor="nb-body" className="block text-[0.82rem] font-bold">
              Notes &amp; Activity Details
            </label>
            <textarea
              id="nb-body"
              rows={4}
              placeholder="Write your private daily schedule, weekly goals, meeting notes, or team coordination reminders..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[110px] w-full resize-y rounded-xl border border-line p-3 text-[0.88rem]"
            />
          </div>

          {/* Interactive Tasks inside Note */}
          <div className="rounded-xl border border-line bg-[#f8faff] p-3.5">
            <label className="mb-2 block text-[0.82rem] font-bold text-ink">
              Action Tasks / Checklist
            </label>
            <div className="grid gap-1.5">
              {tasks.map((task, idx) => (
                <div
                  key={`${task.label}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-1.5"
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2 text-[0.84rem]">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() =>
                        setTasks((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, done: !item.done } : item,
                          ),
                        )
                      }
                      className="size-4 accent-brand"
                    />
                    <span className={task.done ? 'text-mute line-through' : ''}>
                      {task.label}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[0.85rem] font-bold text-mute hover:text-bad"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a task (e.g. Call Tana Shop Chain at 2 PM)"
                className="flex-1 rounded-xl border border-line bg-white px-3 py-1.5 text-[0.84rem]"
              />
              <button
                type="button"
                onClick={() => {
                  const label = newTask.trim();
                  if (!label) return;
                  setTasks((prev) => [...prev, { label, done: false }]);
                  setNewTask('');
                }}
                className={buttonClass('outline', { small: true })}
              >
                + Add Task
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[0.85rem] font-bold text-ink">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="size-4 accent-brand"
            />
            Pin this note to the top of my notebook
          </label>

          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
              {editing ? 'Save Note' : 'Save to My Notebook'}
            </button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
