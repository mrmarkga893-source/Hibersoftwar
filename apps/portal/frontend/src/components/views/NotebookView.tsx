'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { buttonClass } from '@/lib/ui';
import type {
  PersonalNote,
  PersonalNoteTask,
  ViewProps,
} from '@/lib/types';
import { Icon } from '../Icon';

type PlanType = PersonalNote['planType'];
type PriorityType = PersonalNote['priority'];
type ColorType = PersonalNote['color'];

const SECTIONS: Array<{
  id: PlanType;
  label: string;
  dot: string;
  tabBg: string;
  defaultColor: ColorType;
}> = [
  { id: 'Daily', label: 'Daily Plans', dot: 'bg-[#2f5bff]', tabBg: 'bg-blue-50 text-brand border-blue-200', defaultColor: 'blue' },
  { id: 'Weekly', label: 'Weekly Goals', dot: 'bg-emerald-600', tabBg: 'bg-emerald-50 text-emerald-700 border-emerald-200', defaultColor: 'emerald' },
  { id: 'Team Activity', label: 'Team Activity', dot: 'bg-indigo-600', tabBg: 'bg-indigo-50 text-indigo-700 border-indigo-200', defaultColor: 'blue' },
  { id: 'Reading & Books', label: 'Reading & Books', dot: 'bg-amber-500', tabBg: 'bg-amber-50 text-amber-800 border-amber-200', defaultColor: 'amber' },
  { id: 'Idea / Memo', label: 'Ideas & Memos', dot: 'bg-purple-600', tabBg: 'bg-purple-50 text-purple-700 border-purple-200', defaultColor: 'purple' },
];

const PRIORITIES: PriorityType[] = ['Normal', 'High', 'Urgent'];

const COLOR_STYLES: Record<
  ColorType,
  { border: string; accent: string; badge: string; swatch: string; label: string }
> = {
  blue: {
    border: 'border-blue-200',
    accent: 'bg-[#2f5bff]',
    badge: 'bg-blue-50 text-brand',
    swatch: 'bg-[#2f5bff]',
    label: 'Hibret Blue',
  },
  emerald: {
    border: 'border-emerald-200',
    accent: 'bg-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700',
    swatch: 'bg-emerald-600',
    label: 'Emerald',
  },
  amber: {
    border: 'border-amber-200',
    accent: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800',
    swatch: 'bg-amber-500',
    label: 'Amber',
  },
  purple: {
    border: 'border-purple-200',
    accent: 'bg-purple-600',
    badge: 'bg-purple-50 text-purple-700',
    swatch: 'bg-purple-600',
    label: 'Purple',
  },
};

export function NotebookView({ state, today, busy, run }: ViewProps) {
  const notes = state.data.notebook ?? [];
  const { user } = state;

  // Section & Page selection (OneNote 3-pane state)
  const [activeSection, setActiveSection] = useState<'All' | 'Pinned' | PlanType>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [query, setQuery] = useState('');

  // Quick-capture bar for instant Reading Notes & New Ideas
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickType, setQuickType] = useState<'Reading & Books' | 'Idea / Memo'>('Reading & Books');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSource, setQuickSource] = useState('');
  const [quickTakeaway, setQuickTakeaway] = useState('');

  // Page Canvas Editor state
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
  const [dirty, setDirty] = useState(false);

  const visibleNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      .filter((note) => {
        if (activeSection === 'Pinned' && !note.pinned) return false;
        if (
          activeSection !== 'All' &&
          activeSection !== 'Pinned' &&
          note.planType !== activeSection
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
  }, [notes, activeSection, query]);

  const activeNote = useMemo(
    () => (isCreatingNew ? null : notes.find((n) => n.id === selectedId) ?? null),
    [notes, selectedId, isCreatingNew],
  );

  // Auto-select first visible page when none selected
  useEffect(() => {
    if (isCreatingNew) return;
    if (selectedId && notes.some((n) => n.id === selectedId)) return;
    if (visibleNotes.length > 0) {
      setSelectedId(visibleNotes[0].id);
    } else {
      setSelectedId(null);
    }
  }, [notes, visibleNotes, selectedId, isCreatingNew]);

  // Sync editor fields when selected note changes
  useEffect(() => {
    if (!activeNote) return;
    setTitle(activeNote.title);
    setContent(activeNote.content);
    setPlanType(activeNote.planType);
    setSource(activeNote.source ?? '');
    setKeyTakeaway(activeNote.keyTakeaway ?? '');
    setTargetDate(activeNote.targetDate || today);
    setPriority(activeNote.priority);
    setColor(activeNote.color);
    setPinned(activeNote.pinned);
    setTasks(activeNote.tasks.map((t) => ({ ...t })));
    setNewTask('');
    setDirty(false);
  }, [activeNote, today]);

  const startNewPage = (presetSection?: PlanType) => {
    const section =
      presetSection ??
      (activeSection !== 'All' && activeSection !== 'Pinned' ? activeSection : 'Daily');
    const secMeta = SECTIONS.find((s) => s.id === section);
    setIsCreatingNew(true);
    setSelectedId(null);
    setTitle('');
    setContent('');
    setPlanType(section);
    setSource('');
    setKeyTakeaway('');
    setTargetDate(today);
    setPriority('Normal');
    setColor(secMeta?.defaultColor ?? 'blue');
    setPinned(false);
    setTasks([]);
    setNewTask('');
    setDirty(true);
  };

  const selectPage = (note: PersonalNote) => {
    setIsCreatingNew(false);
    setSelectedId(note.id);
  };

  // KPI metrics
  const totalTasks = notes.reduce((sum, n) => sum + n.tasks.length, 0);
  const doneTasks = notes.reduce(
    (sum, n) => sum + n.tasks.filter((t) => t.done).length,
    0,
  );
  const overallProgress =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const pinnedCount = notes.filter((n) => n.pinned).length;

  const savePage = async (event?: FormEvent) => {
    if (event) event.preventDefault();
    if (!title.trim()) return;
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

    if (activeNote && !isCreatingNew) {
      await run(
        () => portalApi.updatePersonalNote(activeNote.id, payload),
        'Page saved to your private notebook',
      );
      setDirty(false);
    } else {
      await run(async () => {
        const res = await portalApi.addPersonalNote(payload);
        const created = res.data.notebook?.[0];
        if (created) {
          setIsCreatingNew(false);
          setSelectedId(created.id);
        }
        return res;
      }, 'New page added to your notebook');
      setDirty(false);
    }
  };

  const submitQuickCapture = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!quickTitle.trim()) return;
    await run(async () => {
      const res = await portalApi.addPersonalNote({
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
      });
      const created = res.data.notebook?.[0];
      if (created) {
        setActiveSection(quickType);
        setIsCreatingNew(false);
        setSelectedId(created.id);
      }
      return res;
    }, quickType === 'Reading & Books' ? 'Reading note saved' : 'New idea saved');
    setQuickTitle('');
    setQuickSource('');
    setQuickTakeaway('');
    setQuickOpen(false);
  };

  const toggleTaskLive = (idx: number) => {
    const nextTasks = tasks.map((t, i) => (i === idx ? { ...t, done: !t.done } : t));
    setTasks(nextTasks);
    if (activeNote && !isCreatingNew) {
      const doneNow = nextTasks.filter((t) => t.done).length;
      const allDone = nextTasks.length > 0 && doneNow === nextTasks.length;
      void run(
        () =>
          portalApi.updatePersonalNote(activeNote.id, {
            title: title.trim() || activeNote.title,
            content,
            planType,
            source: source.trim(),
            keyTakeaway: keyTakeaway.trim(),
            targetDate,
            priority,
            color,
            tasks: nextTasks,
            pinned,
          }),
        allDone
          ? `Goal achieved! "${title || activeNote.title}" is 100% done`
          : `Checklist updated (${doneNow}/${nextTasks.length})`,
      );
    } else {
      setDirty(true);
    }
  };

  const addTaskToPage = () => {
    const label = newTask.trim();
    if (!label) return;
    const nextTasks = [...tasks, { label, done: false }];
    setTasks(nextTasks);
    setNewTask('');
    if (activeNote && !isCreatingNew) {
      void run(
        () =>
          portalApi.updatePersonalNote(activeNote.id, {
            title: title.trim() || activeNote.title,
            content,
            planType,
            source: source.trim(),
            keyTakeaway: keyTakeaway.trim(),
            targetDate,
            priority,
            color,
            tasks: nextTasks,
            pinned,
          }),
        'Task added to page',
      );
    } else {
      setDirty(true);
    }
  };

  const removeTaskFromPage = (idx: number) => {
    const nextTasks = tasks.filter((_, i) => i !== idx);
    setTasks(nextTasks);
    if (activeNote && !isCreatingNew) {
      void run(
        () =>
          portalApi.updatePersonalNote(activeNote.id, {
            title: title.trim() || activeNote.title,
            content,
            planType,
            source: source.trim(),
            keyTakeaway: keyTakeaway.trim(),
            targetDate,
            priority,
            color,
            tasks: nextTasks,
            pinned,
          }),
        'Task removed',
      );
    } else {
      setDirty(true);
    }
  };

  const insertSnippet = (snippet: string) => {
    setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
    setDirty(true);
  };

  const convertLinesToTasks = () => {
    const extracted = content
      .split('\n')
      .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 20)
      .map((label) => ({ label, done: false }));
    if (extracted.length === 0) return;
    setTasks((prev) => [...prev, ...extracted]);
    setDirty(true);
  };

  const activeTheme = COLOR_STYLES[color] ?? COLOR_STYLES.blue;
  const pageDoneCount = tasks.filter((t) => t.done).length;
  const pageProgress = tasks.length > 0 ? Math.round((pageDoneCount / tasks.length) * 100) : 0;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="grid gap-4">
      {/* OneNote Top Ribbon */}
      <div className="rounded-[18px] border border-line bg-white p-4 shadow-[0_6px_20px_rgba(14,26,48,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2f5bff] to-purple-600 text-white shadow-sm">
                <Icon name="book-open" />
              </span>
              <h1 className="font-display text-[1.45rem] font-bold text-ink">
                {user.name}&apos;s Notebook
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[0.72rem] font-bold text-emerald-800">
                <Icon name="shield-check" />
                Private Workspace
              </span>
            </div>
            <p className="mt-1 text-[0.82rem] text-mute">
              Organize your plans, reading notes, and ideas in sections &amp; pages — private to {user.email}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Overall Progress Pill */}
            <div className="hidden sm:flex items-center gap-2.5 rounded-xl border border-line bg-[#f8faff] px-3 py-1.5">
              <span className="text-[0.74rem] font-bold text-mute">Tasks</span>
              <div className="h-2 w-20 overflow-hidden rounded-full bg-[#e6eaf3]">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-[#2f5bff] to-emerald-500 transition-all"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
              <span className="text-[0.76rem] font-extrabold text-emerald-700">
                {doneTasks}/{totalTasks} ({overallProgress}%)
              </span>
            </div>

            <button
              type="button"
              onClick={() => setQuickOpen((prev) => !prev)}
              disabled={busy}
              className={buttonClass('outline', { small: true })}
            >
              <Icon name="book-open" />
              {quickOpen ? 'Close Quick Capture' : 'Quick Reading / Idea'}
            </button>
            <button
              type="button"
              onClick={() =>
                void run(
                  () => portalApi.addExampleNotes(),
                  'Added 3 example pages to your notebook',
                )
              }
              disabled={busy}
              className={buttonClass('outline', { small: true })}
            >
              + 3 Examples
            </button>
            <button
              type="button"
              onClick={() => startNewPage()}
              disabled={busy}
              className={buttonClass('primary', { small: true })}
            >
              <Icon name="plus" />
              New Page
            </button>
          </div>
        </div>

        {/* Search Bar inside Ribbon */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <div className="relative min-w-[220px] flex-1 max-w-[380px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute">
              <Icon name="search" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pages, books, ideas, or tasks..."
              className="w-full rounded-xl border border-line bg-page py-1.5 pl-9 pr-3 text-[0.84rem] font-semibold text-ink focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>
          <span className="text-[0.76rem] font-semibold text-mute">
            Showing {visibleNotes.length} of {notes.length} pages
          </span>
        </div>
      </div>

      {/* Quick Capture Reading Notes & New Ideas */}
      {quickOpen ? (
        <form
          onSubmit={(e) => void submitQuickCapture(e)}
          className="rounded-[18px] border border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-purple-50/60 p-4 shadow-[0_10px_28px_rgba(14,26,48,0.06)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Icon name="book-open" />
              </span>
              <div>
                <h2 className="font-display text-[0.98rem] font-bold text-ink">
                  Quick Capture: Reading Note or New Idea
                </h2>
                <p className="text-[0.76rem] text-mute">
                  Save insights from books, articles, or sudden ideas into your notebook in seconds.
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
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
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
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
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
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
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

      {/* Microsoft OneNote 3-Pane Workspace */}
      <div className="grid min-h-[620px] overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_12px_34px_rgba(14,26,48,0.06)] lg:grid-cols-[220px_270px_1fr]">
        {/* PANE 1: Sections Sidebar */}
        <aside className="border-b border-line bg-[#f8faff] p-3 lg:border-b-0 lg:border-r">
          <div className="mb-2 px-2 text-[0.7rem] font-extrabold uppercase tracking-wider text-mute">
            Sections
          </div>
          <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
            <button
              type="button"
              onClick={() => setActiveSection('All')}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[0.83rem] font-bold transition ${
                activeSection === 'All'
                  ? 'bg-white text-brand shadow-xs ring-1 ring-blue-200'
                  : 'text-ink hover:bg-white/70'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                All Pages
              </span>
              <span className="rounded-full bg-page px-2 py-0.5 text-[0.72rem] text-mute">
                {notes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('Pinned')}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[0.83rem] font-bold transition ${
                activeSection === 'Pinned'
                  ? 'bg-white text-brand shadow-xs ring-1 ring-blue-200'
                  : 'text-ink hover:bg-white/70'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Pinned
              </span>
              <span className="rounded-full bg-page px-2 py-0.5 text-[0.72rem] text-mute">
                {pinnedCount}
              </span>
            </button>

            <div className="my-1.5 hidden border-t border-line lg:block" />

            {SECTIONS.map((sec) => {
              const count = notes.filter((n) => n.planType === sec.id).length;
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[0.83rem] font-bold transition ${
                    active
                      ? 'bg-white text-ink shadow-xs ring-1 ring-line'
                      : 'text-mute hover:bg-white/70 hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className={`h-3 w-1.5 rounded-full ${sec.dot}`} />
                    <span className="truncate">{sec.label}</span>
                  </span>
                  <span className="rounded-full bg-page px-2 py-0.5 text-[0.72rem] text-mute">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* PANE 2: Pages List */}
        <aside className="flex flex-col border-b border-line bg-[#fcfdff] lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
            <span className="text-[0.72rem] font-extrabold uppercase tracking-wider text-mute">
              Pages ({visibleNotes.length})
            </span>
            <button
              type="button"
              onClick={() => startNewPage()}
              className="inline-flex items-center gap-1 rounded-lg bg-tint px-2 py-1 text-[0.74rem] font-bold text-brand hover:bg-brand hover:text-white transition"
            >
              <Icon name="plus" />
              Add Page
            </button>
          </div>

          <div className="max-h-[300px] overflow-y-auto p-2 space-y-1.5 lg:max-h-[580px]">
            {visibleNotes.length === 0 ? (
              <div className="p-6 text-center text-[0.82rem] text-mute">
                No pages in this section yet. Click <b>+ Add Page</b> to create one.
              </div>
            ) : (
              visibleNotes.map((note) => {
                const selected = !isCreatingNew && selectedId === note.id;
                const theme = COLOR_STYLES[note.color] ?? COLOR_STYLES.blue;
                const done = note.tasks.filter((t) => t.done).length;
                const total = note.tasks.length;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => selectPage(note)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected
                        ? `${theme.border} bg-white shadow-[0_6px_16px_rgba(14,26,48,0.07)] ring-1 ring-brand/20`
                        : 'border-transparent bg-transparent hover:border-line hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.66rem] font-extrabold ${theme.badge}`}
                      >
                        {note.planType}
                      </span>
                      <span className="text-[0.68rem] font-semibold text-mute">
                        {note.targetDate}
                      </span>
                    </div>
                    <div className="font-display text-[0.9rem] font-bold text-ink line-clamp-1">
                      {note.pinned ? '📌 ' : ''}
                      {note.title}
                    </div>
                    <p className="mt-0.5 text-[0.76rem] text-mute line-clamp-2">
                      {note.keyTakeaway || note.content || (note.source ? `Source: ${note.source}` : 'Empty page')}
                    </p>
                    {total > 0 ? (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e6eaf3]">
                          <span
                            className={`block h-full rounded-full ${
                              done === total ? 'bg-emerald-500' : 'bg-brand'
                            }`}
                            style={{ width: `${Math.round((done / total) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[0.68rem] font-bold text-mute">
                          {done}/{total}
                        </span>
                      </div>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* PANE 3: Live OneNote Page Canvas */}
        <section className="flex flex-col bg-white">
          {!activeNote && !isCreatingNew ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <div className="grid size-14 place-items-center rounded-2xl bg-tint text-brand">
                <Icon name="book-open" />
              </div>
              <h3 className="mt-3 font-display text-[1.15rem] font-bold text-ink">
                Select a page or create a new one
              </h3>
              <p className="mt-1 max-w-[40ch] text-[0.86rem] text-mute">
                Organize your Daily Plans, Weekly Goals, Reading Notes, and New Ideas in one clean workspace.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => startNewPage('Daily')}
                  className={buttonClass('primary')}
                >
                  <Icon name="plus" />
                  New Page
                </button>
                <button
                  type="button"
                  onClick={() => startNewPage('Reading & Books')}
                  className={buttonClass('outline')}
                >
                  + Reading Note
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void savePage(e)} className="flex flex-1 flex-col">
              {/* Top Accent Bar */}
              <div className={`h-1.5 w-full ${activeTheme.accent}`} />

              {/* Page Properties & Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#fafcff] px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Section"
                    value={planType}
                    onChange={(e) => {
                      setPlanType(e.target.value as PlanType);
                      setDirty(true);
                    }}
                    className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.78rem] font-bold text-ink"
                  >
                    {SECTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id}
                      </option>
                    ))}
                  </select>

                  <input
                    aria-label="Target date"
                    type="date"
                    value={targetDate}
                    onChange={(e) => {
                      setTargetDate(e.target.value);
                      setDirty(true);
                    }}
                    className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.78rem] font-semibold text-ink"
                  />

                  <select
                    aria-label="Priority"
                    value={priority}
                    onChange={(e) => {
                      setPriority(e.target.value as PriorityType);
                      setDirty(true);
                    }}
                    className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.78rem] font-bold text-ink"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p} Priority
                      </option>
                    ))}
                  </select>

                  {/* Color Swatches */}
                  <div className="flex items-center gap-1 rounded-lg border border-line bg-white px-2 py-1">
                    {(Object.keys(COLOR_STYLES) as ColorType[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        title={COLOR_STYLES[c].label}
                        onClick={() => {
                          setColor(c);
                          setDirty(true);
                        }}
                        className={`h-4 w-4 rounded-full ${COLOR_STYLES[c].swatch} transition ${
                          color === c ? 'ring-2 ring-offset-1 ring-ink scale-110' : 'opacity-65 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPinned((prev) => !prev);
                      setDirty(true);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[0.76rem] font-bold transition ${
                      pinned
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-line bg-white text-mute hover:text-ink'
                    }`}
                  >
                    {pinned ? '📌 Pinned' : 'Pin Page'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {dirty ? (
                    <span className="text-[0.74rem] font-bold text-amber-700">
                      Unsaved changes
                    </span>
                  ) : null}
                  <button
                    type="submit"
                    disabled={busy || !title.trim()}
                    className={buttonClass('primary', { small: true })}
                  >
                    <Icon name="check" />
                    {isCreatingNew ? 'Create Page' : 'Save Page'}
                  </button>
                  {activeNote && !isCreatingNew ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        void run(
                          () => portalApi.removePersonalNote(activeNote.id),
                          'Page deleted from notebook',
                        );
                        setSelectedId(null);
                      }}
                      className={buttonClass('danger', { small: true })}
                    >
                      <Icon name="trash-2" />
                      Delete
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Page Body */}
              <div className="flex-1 space-y-4 p-5 sm:p-7">
                {/* Large OneNote Page Title */}
                <div>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="Page Title (e.g. Weekly Goals, Book Notes, New Product Idea)..."
                    className="w-full border-0 border-b border-line bg-transparent pb-2 font-display text-[1.55rem] font-extrabold text-ink placeholder:text-mute/60 focus:border-brand focus:outline-none"
                  />
                </div>

                {/* Source & Key Takeaway Strip (great for Reading & Ideas) */}
                <div className="grid gap-3 rounded-2xl border border-line bg-[#f8faff] p-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[0.72rem] font-extrabold uppercase tracking-wider text-mute mb-1">
                      Source (Book / Article / Link)
                    </label>
                    <input
                      type="text"
                      value={source}
                      onChange={(e) => {
                        setSource(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="e.g. Clean Architecture, Blog, Client Meeting"
                      className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-[0.84rem]"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] font-extrabold uppercase tracking-wider text-mute mb-1">
                      Key Idea / Core Takeaway
                    </label>
                    <input
                      type="text"
                      value={keyTakeaway}
                      onChange={(e) => {
                        setKeyTakeaway(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="Main lesson, quote, or action insight"
                      className="w-full rounded-xl border border-line bg-white px-3 py-1.5 text-[0.84rem]"
                    />
                  </div>
                </div>

                {/* OneNote Formatting / Insert Ribbon */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-[#fafcff] px-3 py-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-mute">
                      Insert:
                    </span>
                    <button
                      type="button"
                      onClick={() => insertSnippet('## Section Heading')}
                      className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.75rem] font-bold text-ink hover:border-brand hover:text-brand"
                    >
                      H Heading
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('• Bullet point')}
                      className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.75rem] font-bold text-ink hover:border-brand hover:text-brand"
                    >
                      • Bullet
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('> Key quote or insight')}
                      className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.75rem] font-bold text-ink hover:border-brand hover:text-brand"
                    >
                      ❝ Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet(`— Note logged (${today})`)}
                      className="rounded-lg border border-line bg-white px-2.5 py-1 text-[0.75rem] font-bold text-ink hover:border-brand hover:text-brand"
                    >
                      🕒 Date Stamp
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={convertLinesToTasks}
                    className="rounded-lg border border-brand/30 bg-tint px-2.5 py-1 text-[0.75rem] font-bold text-brand hover:bg-brand hover:text-white transition"
                  >
                    ✓ Lines → Checklist
                  </button>
                </div>

                {/* Main Ruled / Clean Writing Canvas */}
                <div>
                  <textarea
                    rows={8}
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="Start typing your notes, meeting minutes, book highlights, or daily thoughts..."
                    className="min-h-[210px] w-full resize-y rounded-2xl border border-line bg-white p-4 text-[0.92rem] leading-7 text-ink placeholder:text-mute/70 focus:border-brand focus:outline-none"
                  />
                  <div className="mt-1 flex justify-end text-[0.72rem] font-semibold text-mute">
                    {wordCount} words
                  </div>
                </div>

                {/* Interactive Action Checklist inside Page */}
                <div className="rounded-2xl border border-line bg-[#f8faff] p-4">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.82rem] font-extrabold text-ink">
                      Action Checklist ({pageDoneCount}/{tasks.length})
                    </span>
                    {tasks.length > 0 ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-extrabold ${
                          pageProgress === 100
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-blue-50 text-brand'
                        }`}
                      >
                        {pageProgress === 100 ? '✓ Achieved 100%' : `${pageProgress}%`}
                      </span>
                    ) : null}
                  </div>

                  {tasks.length > 0 ? (
                    <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#e6eaf3]">
                      <span
                        className={`block h-full rounded-full transition-all duration-300 ${
                          pageProgress === 100 ? 'bg-emerald-500' : 'bg-brand'
                        }`}
                        style={{ width: `${pageProgress}%` }}
                      />
                    </div>
                  ) : null}

                  <div className="grid gap-1.5">
                    {tasks.map((task, idx) => (
                      <div
                        key={`${task.label}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-2"
                      >
                        <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-[0.85rem]">
                          <input
                            type="checkbox"
                            checked={task.done}
                            disabled={busy}
                            onChange={() => toggleTaskLive(idx)}
                            className="size-4 accent-brand"
                          />
                          <span className={task.done ? 'text-mute line-through' : 'font-medium text-ink'}>
                            {task.label}
                          </span>
                        </label>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => removeTaskFromPage(idx)}
                          className="text-[0.9rem] font-bold text-mute hover:text-bad px-1"
                          aria-label="Remove task"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTaskToPage();
                        }
                      }}
                      placeholder="+ Add an action item or to-do step..."
                      className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
                    />
                    <button
                      type="button"
                      disabled={busy || !newTask.trim()}
                      onClick={addTaskToPage}
                      className={buttonClass('outline', { small: true })}
                    >
                      + Add Task
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
