'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { buttonClass } from '@/lib/ui';
import type {
  PersonalNote,
  PersonalNoteComment,
  PersonalNoteTask,
  ViewProps,
} from '@/lib/types';
import { Icon } from '../Icon';

type PlanType = PersonalNote['planType'];
type PriorityType = PersonalNote['priority'];
type ColorType = PersonalNote['color'];
type VisibilityType = NonNullable<PersonalNote['visibility']>;

const SECTIONS: Array<{ id: PlanType; label: string; dot: string; defaultColor: ColorType }> = [
  { id: 'Daily', label: 'Daily', dot: 'bg-[#2f5bff]', defaultColor: 'blue' },
  { id: 'Weekly', label: 'Weekly', dot: 'bg-emerald-600', defaultColor: 'emerald' },
  { id: 'Team Activity', label: 'Team Activity', dot: 'bg-indigo-600', defaultColor: 'blue' },
  { id: 'Reading & Books', label: 'Reading & Books', dot: 'bg-amber-500', defaultColor: 'amber' },
  { id: 'Idea / Memo', label: 'Ideas', dot: 'bg-purple-600', defaultColor: 'purple' },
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
    label: 'Blue',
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
  const team = state.data.team ?? [];
  const { user } = state;
  const myEmail = user.email.toLowerCase();

  const [activeTab, setActiveTab] = useState<'All' | 'Private' | 'Shared' | 'Pinned' | PlanType>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [query, setQuery] = useState('');

  // Quick-capture bar for Reading Notes & New Ideas
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickType, setQuickType] = useState<'Reading & Books' | 'Idea / Memo'>('Reading & Books');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSource, setQuickSource] = useState('');
  const [quickTakeaway, setQuickTakeaway] = useState('');

  // Page Editor state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [planType, setPlanType] = useState<PlanType>('Daily');
  const [source, setSource] = useState('');
  const [keyTakeaway, setKeyTakeaway] = useState('');
  const [visibility, setVisibility] = useState<VisibilityType>('private');
  const [mentions, setMentions] = useState<string[]>([]);
  const [comments, setComments] = useState<PersonalNoteComment[]>([]);
  const [newComment, setNewComment] = useState('');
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
        const isShared =
          note.visibility === 'team' ||
          note.visibility === 'shared' ||
          (note.mentions?.length ?? 0) > 0 ||
          note.ownerEmail.toLowerCase() !== myEmail;

        if (activeTab === 'Pinned' && !note.pinned) return false;
        if (activeTab === 'Private' && isShared) return false;
        if (activeTab === 'Shared' && !isShared) return false;
        if (
          activeTab !== 'All' &&
          activeTab !== 'Pinned' &&
          activeTab !== 'Private' &&
          activeTab !== 'Shared' &&
          note.planType !== activeTab
        ) {
          return false;
        }
        if (!q) return true;
        return `${note.title} ${note.content} ${note.source ?? ''} ${note.keyTakeaway ?? ''} ${note.ownerName} ${note.planType} ${(note.mentions ?? []).join(' ')} ${note.tasks
          .map((t) => t.label)
          .join(' ')}`
          .toLowerCase()
          .includes(q);
      });
  }, [notes, activeTab, query, myEmail]);

  const activeNote = useMemo(
    () => (isCreatingNew ? null : notes.find((n) => n.id === selectedId) ?? null),
    [notes, selectedId, isCreatingNew],
  );

  useEffect(() => {
    if (isCreatingNew) return;
    if (selectedId && notes.some((n) => n.id === selectedId)) return;
    if (visibleNotes.length > 0) {
      setSelectedId(visibleNotes[0].id);
    } else {
      setSelectedId(null);
    }
  }, [notes, visibleNotes, selectedId, isCreatingNew]);

  useEffect(() => {
    if (!activeNote) return;
    setTitle(activeNote.title);
    setContent(activeNote.content);
    setPlanType(activeNote.planType);
    setSource(activeNote.source ?? '');
    setKeyTakeaway(activeNote.keyTakeaway ?? '');
    setVisibility(activeNote.visibility ?? 'private');
    setMentions(activeNote.mentions ?? []);
    setComments(activeNote.comments ?? []);
    setNewComment('');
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
      (activeTab !== 'All' &&
      activeTab !== 'Pinned' &&
      activeTab !== 'Private' &&
      activeTab !== 'Shared'
        ? activeTab
        : 'Daily');
    const secMeta = SECTIONS.find((s) => s.id === section);
    setIsCreatingNew(true);
    setSelectedId(null);
    setTitle('');
    setContent('');
    setPlanType(section);
    setSource('');
    setKeyTakeaway('');
    setVisibility(activeTab === 'Shared' ? 'shared' : 'private');
    setMentions([]);
    setComments([]);
    setNewComment('');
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

  const totalTasks = notes.reduce((sum, n) => sum + n.tasks.length, 0);
  const doneTasks = notes.reduce(
    (sum, n) => sum + n.tasks.filter((t) => t.done).length,
    0,
  );
  const overallProgress =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const sharedCount = notes.filter(
    (n) =>
      n.visibility === 'team' ||
      n.visibility === 'shared' ||
      (n.mentions?.length ?? 0) > 0 ||
      n.ownerEmail.toLowerCase() !== myEmail,
  ).length;

  const buildPayload = (overrides?: Partial<PersonalNote>) => ({
    title: (overrides?.title ?? title).trim() || 'Untitled Note',
    content: overrides?.content ?? content,
    planType: overrides?.planType ?? planType,
    source: (overrides?.source ?? source).trim(),
    keyTakeaway: (overrides?.keyTakeaway ?? keyTakeaway).trim(),
    visibility: overrides?.visibility ?? visibility,
    mentions: overrides?.mentions ?? mentions,
    comments: overrides?.comments ?? comments,
    targetDate: overrides?.targetDate ?? targetDate,
    priority: overrides?.priority ?? priority,
    color: overrides?.color ?? color,
    tasks: overrides?.tasks ?? tasks,
    pinned: overrides?.pinned ?? pinned,
  });

  const savePage = async (event?: FormEvent) => {
    if (event) event.preventDefault();
    if (!title.trim()) return;
    const payload = buildPayload();

    if (activeNote && !isCreatingNew) {
      await run(
        () => portalApi.updatePersonalNote(activeNote.id, payload),
        'Note saved',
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
      }, 'Note added to your notebook');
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
        visibility: 'private',
        mentions: [],
        comments: [],
        targetDate: today,
        priority: 'Normal',
        color: quickType === 'Reading & Books' ? 'amber' : 'purple',
        tasks: [],
        pinned: false,
      });
      const created = res.data.notebook?.[0];
      if (created) {
        setActiveTab(quickType);
        setIsCreatingNew(false);
        setSelectedId(created.id);
      }
      return res;
    }, quickType === 'Reading & Books' ? 'Reading note saved' : 'Idea saved');
    setQuickTitle('');
    setQuickSource('');
    setQuickTakeaway('');
    setQuickOpen(false);
  };

  const toggleMention = (email: string) => {
    const normalized = email.toLowerCase();
    const nextMentions = mentions.includes(normalized)
      ? mentions.filter((m) => m !== normalized)
      : [...mentions, normalized];
    const nextVisibility: VisibilityType =
      nextMentions.length > 0 && visibility === 'private' ? 'shared' : visibility;
    setMentions(nextMentions);
    setVisibility(nextVisibility);
    setDirty(true);
  };

  const toggleTaskLive = (idx: number) => {
    const nextTasks = tasks.map((t, i) => (i === idx ? { ...t, done: !t.done } : t));
    setTasks(nextTasks);
    if (activeNote && !isCreatingNew) {
      const doneNow = nextTasks.filter((t) => t.done).length;
      const allDone = nextTasks.length > 0 && doneNow === nextTasks.length;
      void run(
        () => portalApi.updatePersonalNote(activeNote.id, buildPayload({ tasks: nextTasks })),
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
        () => portalApi.updatePersonalNote(activeNote.id, buildPayload({ tasks: nextTasks })),
        'Task added',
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
        () => portalApi.updatePersonalNote(activeNote.id, buildPayload({ tasks: nextTasks })),
        'Task removed',
      );
    } else {
      setDirty(true);
    }
  };

  const addComment = () => {
    const text = newComment.trim();
    if (!text) return;
    const entry: PersonalNoteComment = {
      id: `cmt-${Date.now()}`,
      authorName: user.name,
      authorEmail: user.email,
      text,
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    const nextComments = [...comments, entry];
    setComments(nextComments);
    setNewComment('');
    if (activeNote && !isCreatingNew) {
      void run(
        () => portalApi.updatePersonalNote(activeNote.id, buildPayload({ comments: nextComments })),
        'Comment posted',
      );
    } else {
      setDirty(true);
    }
  };

  const activeTheme = COLOR_STYLES[color] ?? COLOR_STYLES.blue;
  const pageDoneCount = tasks.filter((t) => t.done).length;
  const pageProgress = tasks.length > 0 ? Math.round((pageDoneCount / tasks.length) * 100) : 0;
  const isOwner = !activeNote || activeNote.ownerEmail.toLowerCase() === myEmail;
  const showSourceFields =
    planType === 'Reading & Books' ||
    planType === 'Idea / Memo' ||
    Boolean(source) ||
    Boolean(keyTakeaway);

  return (
    <div className="grid gap-4">
      {/* Clean Simple Header + Action Bar */}
      <div className="rounded-[18px] border border-line bg-white p-4 shadow-[0_6px_20px_rgba(14,26,48,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2f5bff] to-purple-600 text-white shadow-sm">
              <Icon name="book-open" />
            </span>
            <div>
              <h1 className="font-display text-[1.35rem] font-bold text-ink">
                Notebook &amp; Team Notes
              </h1>
              <p className="text-[0.8rem] text-mute">
                Keep private plans &amp; reading notes, or <b>@mention</b> teammates like Basecamp to collaborate.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-line bg-[#f8faff] px-3 py-1.5 text-[0.76rem] font-bold">
              <span className="text-mute">Tasks:</span>
              <span className="text-emerald-700">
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
              {quickOpen ? 'Close' : 'Quick Reading / Idea'}
            </button>
            <button
              type="button"
              onClick={() => startNewPage()}
              disabled={busy}
              className={buttonClass('primary', { small: true })}
            >
              <Icon name="plus" />
              New Note
            </button>
          </div>
        </div>

        {/* Simple Filter Pills + Search */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'All', label: `All (${notes.length})` },
                { id: 'Private', label: '🔒 Private' },
                { id: 'Shared', label: `👥 Shared & @Mentions (${sharedCount})` },
                { id: 'Pinned', label: '📌 Pinned' },
                ...SECTIONS.map((s) => ({ id: s.id, label: s.label })),
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-[0.78rem] font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-brand text-white shadow-xs'
                    : 'bg-page text-mute hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] flex-1 max-w-[260px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute">
              <Icon name="search" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes, @mentions..."
              className="w-full rounded-xl border border-line bg-page py-1.5 pl-9 pr-3 text-[0.82rem] font-semibold text-ink focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Quick Capture Reading Notes & New Ideas */}
      {quickOpen ? (
        <form
          onSubmit={(e) => void submitQuickCapture(e)}
          className="rounded-[18px] border border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-purple-50/60 p-4 shadow-[0_10px_28px_rgba(14,26,48,0.06)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-[0.98rem] font-bold text-ink">
              Quick Capture: Reading Note or New Idea
            </h2>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
              {(['Reading & Books', 'Idea / Memo'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setQuickType(kind)}
                  className={`rounded-lg px-3 py-1 text-[0.76rem] font-bold transition ${
                    quickType === kind ? 'bg-brand text-white' : 'text-mute hover:text-ink'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="text"
              required
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder={quickType === 'Reading & Books' ? 'Topic / Chapter *' : 'Idea Title *'}
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
            />
            <input
              type="text"
              value={quickSource}
              onChange={(e) => setQuickSource(e.target.value)}
              placeholder="Source (Book / Article / Inspiration)"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
            />
            <input
              type="text"
              value={quickTakeaway}
              onChange={(e) => setQuickTakeaway(e.target.value)}
              placeholder="Key Takeaway / Core Insight"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
            />
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className={buttonClass('outline', { small: true })}
            >
              Cancel
            </button>
            <button type="submit" disabled={busy} className={buttonClass('primary', { small: true })}>
              Save to Notebook
            </button>
          </div>
        </form>
      ) : null}

      {/* Clean 2-Column Workspace: Simple Notes List + Spacious Editor */}
      <div className="grid min-h-[580px] gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Left Column: Pages List */}
        <aside className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_6px_20px_rgba(14,26,48,0.04)]">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-[0.76rem] font-extrabold uppercase tracking-wider text-mute">
              Notes ({visibleNotes.length})
            </span>
            <button
              type="button"
              onClick={() =>
                void run(
                  () => portalApi.addExampleNotes(),
                  'Added 3 example notes',
                )
              }
              disabled={busy}
              className="text-[0.74rem] font-bold text-brand hover:underline"
            >
              + 3 Examples
            </button>
          </div>

          <div className="max-h-[300px] overflow-y-auto p-2.5 space-y-1.5 lg:max-h-[620px]">
            {visibleNotes.length === 0 ? (
              <div className="p-6 text-center text-[0.82rem] text-mute">
                No notes here yet. Click <b>+ New Note</b> to start.
              </div>
            ) : (
              visibleNotes.map((note) => {
                const selected = !isCreatingNew && selectedId === note.id;
                const theme = COLOR_STYLES[note.color] ?? COLOR_STYLES.blue;
                const done = note.tasks.filter((t) => t.done).length;
                const total = note.tasks.length;
                const isShared =
                  note.visibility === 'team' ||
                  note.visibility === 'shared' ||
                  (note.mentions?.length ?? 0) > 0;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => selectPage(note)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected
                        ? `${theme.border} bg-[#f8faff] shadow-xs ring-1 ring-brand/25`
                        : 'border-transparent hover:border-line hover:bg-page/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span className={`rounded-full px-2 py-0.5 text-[0.66rem] font-extrabold ${theme.badge}`}>
                        {note.planType}
                      </span>
                      <span className="text-[0.68rem] font-semibold text-mute">
                        {isShared ? '👥 Shared' : '🔒 Private'}
                      </span>
                    </div>
                    <div className="font-display text-[0.9rem] font-bold text-ink line-clamp-1">
                      {note.pinned ? '📌 ' : ''}
                      {note.title}
                    </div>
                    <p className="mt-0.5 text-[0.76rem] text-mute line-clamp-1">
                      {note.keyTakeaway || note.content || note.targetDate}
                    </p>
                    {total > 0 ? (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e6eaf3]">
                          <span
                            className={`block h-full rounded-full ${done === total ? 'bg-emerald-500' : 'bg-brand'}`}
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

        {/* Right Column: Spacious Basecamp + OneNote Editor */}
        <section className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_6px_20px_rgba(14,26,48,0.04)]">
          {!activeNote && !isCreatingNew ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <div className="grid size-14 place-items-center rounded-2xl bg-tint text-brand">
                <Icon name="book-open" />
              </div>
              <h3 className="mt-3 font-display text-[1.15rem] font-bold text-ink">
                Select a note or create a new one
              </h3>
              <p className="mt-1 max-w-[40ch] text-[0.86rem] text-mute">
                Write private daily plans, capture reading insights, or <b>@mention</b> teammates to collaborate.
              </p>
              <button
                type="button"
                onClick={() => startNewPage('Daily')}
                className={`${buttonClass('primary')} mt-4`}
              >
                <Icon name="plus" />
                Create First Note
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void savePage(e)} className="flex flex-1 flex-col">
              <div className={`h-1.5 w-full ${activeTheme.accent}`} />

              {/* Clean Single-Row Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#fafcff] px-5 py-3">
                <div className="flex flex-wrap items-center gap-2 text-[0.78rem] text-mute">
                  <span>
                    {activeNote ? `By ${activeNote.ownerName}` : `New note by ${user.name}`}
                  </span>
                  {dirty ? (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-700">
                      Unsaved changes
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPinned((prev) => !prev);
                      setDirty(true);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-[0.78rem] font-bold transition ${
                      pinned
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-line bg-white text-mute hover:text-ink'
                    }`}
                  >
                    {pinned ? '📌 Pinned' : 'Pin'}
                  </button>
                  <button
                    type="submit"
                    disabled={busy || !title.trim()}
                    className={buttonClass('primary', { small: true })}
                  >
                    <Icon name="check" />
                    {isCreatingNew ? 'Create Note' : 'Save Note'}
                  </button>
                  {activeNote && !isCreatingNew && isOwner ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        void run(
                          () => portalApi.removePersonalNote(activeNote.id),
                          'Note deleted',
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

              <div className="flex-1 space-y-5 p-5 sm:p-7">
                {/* Large Title */}
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Note title..."
                  className="w-full border-0 border-b border-line bg-transparent pb-2 font-display text-[1.5rem] font-extrabold text-ink placeholder:text-mute/60 focus:border-brand focus:outline-none"
                />

                {/* Compact Inline Metadata Row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="Category"
                    value={planType}
                    onChange={(e) => {
                      setPlanType(e.target.value as PlanType);
                      setDirty(true);
                    }}
                    className="rounded-xl border border-line bg-page px-3 py-1.5 text-[0.8rem] font-bold text-ink"
                  >
                    {SECTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <input
                    aria-label="Date"
                    type="date"
                    value={targetDate}
                    onChange={(e) => {
                      setTargetDate(e.target.value);
                      setDirty(true);
                    }}
                    className="rounded-xl border border-line bg-page px-3 py-1.5 text-[0.8rem] font-semibold text-ink"
                  />

                  <select
                    aria-label="Priority"
                    value={priority}
                    onChange={(e) => {
                      setPriority(e.target.value as PriorityType);
                      setDirty(true);
                    }}
                    className="rounded-xl border border-line bg-page px-3 py-1.5 text-[0.8rem] font-bold text-ink"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p} Priority
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5 rounded-xl border border-line bg-page px-2.5 py-1.5">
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
                </div>

                {/* Basecamp-Style Visibility & @Mention Collaboration */}
                <div className="rounded-2xl border border-line bg-[#f8faff] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.76rem] font-extrabold uppercase tracking-wider text-mute">
                      Sharing &amp; @Mentions (Basecamp Style)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'private', label: '🔒 Private (Only me)' },
                          { id: 'shared', label: '👥 @Mentioned People' },
                          { id: 'team', label: '🌐 Whole Team' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setVisibility(opt.id);
                            setDirty(true);
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[0.75rem] font-bold transition ${
                            visibility === opt.id
                              ? 'bg-brand text-white shadow-xs'
                              : 'bg-white border border-line text-mute hover:text-ink'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Team Member @Mention Chips */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[0.74rem] font-bold text-mute mr-1">@Mention:</span>
                    {team.map((member) => {
                      const email = member.email.toLowerCase();
                      const tagged = mentions.includes(email);
                      return (
                        <button
                          key={member.email}
                          type="button"
                          onClick={() => toggleMention(email)}
                          className={`rounded-full px-2.5 py-1 text-[0.74rem] font-bold transition ${
                            tagged
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'border border-line bg-white text-ink hover:border-brand hover:text-brand'
                          }`}
                        >
                          @{member.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Source & Key Takeaway (shown for Reading / Ideas) */}
                {showSourceFields ? (
                  <div className="grid gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={source}
                      onChange={(e) => {
                        setSource(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="Source (Book, Article, Link)..."
                      className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
                    />
                    <input
                      type="text"
                      value={keyTakeaway}
                      onChange={(e) => {
                        setKeyTakeaway(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="Key Idea / Core Takeaway..."
                      className="w-full rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
                    />
                  </div>
                ) : null}

                {/* Clean Writing Area */}
                <textarea
                  rows={6}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Write your notes, plan, or ideas here... (Tip: tag teammates above with @Mention to collaborate)"
                  className="min-h-[160px] w-full resize-y rounded-2xl border border-line bg-white p-4 text-[0.92rem] leading-7 text-ink placeholder:text-mute/70 focus:border-brand focus:outline-none"
                />

                {/* Simple Action Checklist */}
                <div className="rounded-2xl border border-line bg-[#f8faff] p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[0.82rem] font-extrabold text-ink">
                      Checklist ({pageDoneCount}/{tasks.length})
                    </span>
                    {tasks.length > 0 ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-extrabold ${
                          pageProgress === 100
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-blue-50 text-brand'
                        }`}
                      >
                        {pageProgress === 100 ? '✓ 100% Done' : `${pageProgress}%`}
                      </span>
                    ) : null}
                  </div>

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
                          className="px-1 text-[0.9rem] font-bold text-mute hover:text-bad"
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
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTaskToPage();
                        }
                      }}
                      placeholder="+ Add a checklist step..."
                      className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-[0.84rem]"
                    />
                    <button
                      type="button"
                      disabled={busy || !newTask.trim()}
                      onClick={addTaskToPage}
                      className={buttonClass('outline', { small: true })}
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Basecamp-Style Discussion / Comments Thread */}
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="mb-3 text-[0.82rem] font-extrabold text-ink">
                    Discussion &amp; Updates ({comments.length})
                  </div>

                  {comments.length > 0 ? (
                    <div className="mb-3 space-y-2">
                      {comments.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-line bg-[#f8faff] px-3.5 py-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[0.74rem]">
                            <b className="text-ink">{c.authorName}</b>
                            <span className="text-mute">{c.createdAt}</span>
                          </div>
                          <p className="mt-1 text-[0.84rem] text-ink">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addComment();
                        }
                      }}
                      placeholder="Post a comment or @mention update..."
                      className="flex-1 rounded-xl border border-line bg-page px-3 py-2 text-[0.84rem] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={busy || !newComment.trim()}
                      onClick={addComment}
                      className={buttonClass('outline', { small: true })}
                    >
                      Post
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
