'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, portalApi, setToken } from '@/lib/api';
import { getWebsiteOrigin, initials, NAV, todayIso } from '@/lib/portal';
import { buttonClass } from '@/lib/ui';
import type {
  PipelineKind,
  PortalState,
  ViewKey,
  ViewProps,
} from '@/lib/types';
import { Drawer } from './Drawer';
import { HibretToast } from './HibretToast';
import { Icon } from './Icon';
import { Login } from './Login';
import { CustomersView } from './views/CustomersView';
import { Dashboard } from './views/Dashboard';
import { NotebookView } from './views/NotebookView';
import { PartnersManageView } from './views/PartnersManageView';
import { PaymentsView } from './views/PaymentsView';
import { PipelineView } from './views/PipelineView';
import { ProjectsView } from './views/ProjectsView';
import { TeamView } from './views/TeamView';
import { WebsiteView } from './views/WebsiteView';
import { WhatsNewView } from './views/WhatsNewView';

export interface PipelineFilter {
  status: string;
  query: string;
}

const EMPTY_FILTERS: Record<PipelineKind, PipelineFilter> = {
  stu: { status: 'All', query: '' },
  app: { status: 'All', query: '' },
  req: { status: 'All', query: '' },
};

export function PortalApp() {
  const [status, setStatus] = useState<'loading' | 'out' | 'in'>('loading');
  const [state, setState] = useState<PortalState | null>(null);
  const [view, setView] = useState<ViewKey>('dash');
  const [drawer, setDrawer] = useState<{ kind: PipelineKind; id: number } | null>(
    null,
  );
  const [filters, setFilters] =
    useState<Record<PipelineKind, PipelineFilter>>(EMPTY_FILTERS);
  const [busy, setBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [nowLabel, setNowLabel] = useState('');
  const [dark, setDark] = useState(false);
  const [pendingProposals, setPendingProposals] = useState<
    { id: string; title: string; organizationName: string; createdAt: string }[]
  >([]);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const busyRef = useRef(false);
  const toastTimer = useRef<number | null>(null);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(''), 3400);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  // Live standardized clock in the Portal top bar.
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const timeStr = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setNowLabel(`${dateStr} · ${timeStr}`);
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Restore saved dark/light theme preference.
  useEffect(() => {
    const saved = window.localStorage.getItem('hibret_portal_theme');
    const isDark = saved === 'dark';
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      window.localStorage.setItem(
        'hibret_portal_theme',
        next ? 'dark' : 'light',
      );
      return next;
    });
  };

  // Poll incoming partner proposals and close notification dropdown on outside click.
  useEffect(() => {
    if (status !== 'in') return;
    let active = true;

    const refresh = () => {
      portalApi
        .getPartnerProposals()
        .then((list) => {
          if (!active) return;
          setPendingProposals(
            list.filter((item) => item.status === 'Under Review'),
          );
        })
        .catch(() => {
          // Ignore transient errors when website API is unavailable.
        });
    };

    refresh();
    const timer = window.setInterval(refresh, 8000);
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [status]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Restore the saved session when the page loads.
  useEffect(() => {
    let active = true;
    portalApi
      .state()
      .then((next) => {
        if (!active) return;
        setState(next);
        setStatus('in');
      })
      .catch(() => {
        if (!active) return;
        setToken('');
        setStatus('out');
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const result = await portalApi.login(email, password);
    setToken(result.token);
    setState(result.state);
    setView('dash');
    setDrawer(null);
    setFilters(EMPTY_FILTERS);
    setStatus('in');
  };

  const logout = async () => {
    try {
      await portalApi.logout();
    } catch {
      // Signing out locally is still correct when the API is unreachable.
    }
    setToken('');
    setState(null);
    setDrawer(null);
    setView('dash');
    setStatus('out');
  };

  const run = useCallback(
    async (fn: () => Promise<PortalState>, okMessage?: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      try {
        const next = await fn();
        setState(next);
        if (okMessage) toast(okMessage);
      } catch (caught) {
        if (caught instanceof ApiError && caught.status === 401) {
          setToken('');
          setState(null);
          setDrawer(null);
          setStatus('out');
          toast('Your session ended. Sign in again.');
          return;
        }
        toast(caught instanceof Error ? caught.message : 'Something went wrong.');
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [toast],
  );

  const go = useCallback(
    (next: ViewKey) => {
      if (!state) return;
      setView(state.permissions.includes(next) ? next : 'dash');
      setDrawer(null);
    },
    [state],
  );

  if (status === 'loading') {
    return (
      <div
        id="login"
        className="grid min-h-screen grid-cols-1 place-items-center bg-page"
      >
        <div className="flex items-center gap-3 text-mute">
          <span className="grid size-9 place-items-center rounded-[10px] bg-brand font-display text-[1.1rem] font-extrabold text-white">
            H
          </span>
          Loading portal...
        </div>
      </div>
    );
  }

  if (status === 'out' || !state) {
    return (
      <>
        <Login onLogin={login} />
        <HibretToast message={toastMessage} onClose={() => setToastMessage('')} />
      </>
    );
  }

  const today = todayIso();
  const allowed = (area: ViewKey) => state.permissions.includes(area);

  const notifications: {
    id: string;
    area: ViewKey;
    tag: string;
    title: string;
    urgent?: boolean;
  }[] = [];

  if (allowed('prt')) {
    pendingProposals.forEach((p) => {
      notifications.push({
        id: `prt-${p.id}`,
        area: 'prt',
        tag: 'Partner Proposal',
        title: `${p.organizationName}: ${p.title}`,
      });
    });
  }
  if (allowed('req')) {
    state.data.pipelines.req.entries
      .filter((e) => e.status === 'New')
      .forEach((e) => {
        notifications.push({
          id: `req-${e.id}`,
          area: 'req',
          tag: 'Organisation Request',
          title: `${e.name} — ${e.fields.Need || 'New request'}`,
        });
      });
  }
  if (allowed('stu')) {
    state.data.pipelines.stu.entries
      .filter((e) => e.status === 'New')
      .forEach((e) => {
        notifications.push({
          id: `stu-${e.id}`,
          area: 'stu',
          tag: 'Student / Intern',
          title: `${e.name} — ${e.fields.Programme || 'New registration'}`,
        });
      });
  }
  if (allowed('app')) {
    state.data.pipelines.app.entries
      .filter((e) => e.status === 'New')
      .forEach((e) => {
        notifications.push({
          id: `app-${e.id}`,
          area: 'app',
          tag: 'Join Application',
          title: `${e.name} — ${e.fields['Area of interest'] || 'New applicant'}`,
        });
      });
  }
  if (allowed('pay')) {
    state.data.invoices
      .filter((inv) => !inv.paid && inv.due < today)
      .forEach((inv) => {
        notifications.push({
          id: `pay-${inv.id}`,
          area: 'pay',
          tag: 'Overdue Invoice',
          title: `${inv.number} (${inv.customer}) is overdue`,
          urgent: true,
        });
      });
  }

  const unreadCount = notifications.filter(
    (item) => !seenIds.includes(item.id),
  ).length;

  const badgeCountFor = (key: ViewKey): number => {
    if (key === 'prt') return pendingProposals.length;
    if (key === 'req') {
      return state.data.pipelines.req.entries.filter((e) => e.status === 'New')
        .length;
    }
    if (key === 'stu') {
      return state.data.pipelines.stu.entries.filter((e) => e.status === 'New')
        .length;
    }
    if (key === 'app') {
      return state.data.pipelines.app.entries.filter((e) => e.status === 'New')
        .length;
    }
    return 0;
  };

  const viewProps: ViewProps = { state, today, busy, run, toast, go };

  return (
    <>
      <div
        id="app"
        className="grid min-h-screen grid-cols-1 overflow-x-hidden bg-page min-[861px]:grid-cols-[280px_minmax(0,1fr)]"
      >
        {/* Mobile top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 min-[861px]:hidden">
          <span className="flex items-center gap-[0.6rem] text-[1.1rem] font-extrabold">
            <span className="grid size-8 flex-none place-items-center rounded-[9px] bg-brand font-display text-[1rem] font-extrabold text-white">
              H
            </span>
            Hibret
            <small className="-ml-1 mt-[0.3rem] font-medium">Portal</small>
          </span>
          <span className="flex items-center gap-2">
            <span
              className="grid size-9 flex-none place-items-center rounded-full bg-brand text-[0.8rem] font-extrabold text-white"
              title={`${state.user.name}, ${state.user.role}`}
            >
              {initials(state.user.name)}
            </span>
            <button
              type="button"
              className={buttonClass('outline', { small: true })}
              onClick={() => void logout()}
              aria-label="Sign out"
            >
              <Icon name="log-out" />
              Sign out
            </button>
          </span>
        </div>

        <nav
          className="flex items-center gap-[0.3rem] overflow-x-auto border-b border-line bg-white px-4 py-2 min-[861px]:sticky min-[861px]:top-0 min-[861px]:flex min-[861px]:h-screen min-[861px]:flex-col min-[861px]:items-stretch min-[861px]:gap-0.5 min-[861px]:overflow-hidden min-[861px]:border-b-0 min-[861px]:border-r min-[861px]:px-3.5 min-[861px]:py-3.5"
          aria-label="Portal"
        >
          <div className="mb-3 hidden items-center gap-[0.6rem] text-[1.1rem] font-extrabold min-[861px]:flex">
            <span className="grid size-8 flex-none place-items-center rounded-[10px] bg-brand font-display text-[1rem] font-extrabold text-white">
              H
            </span>
            <span>
              Hibret
              <small className="font-medium">Software Solutions Portal</small>
            </span>
          </div>
          <p className="mb-1 hidden px-2 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-mute min-[861px]:block">
            Workspace
          </p>
          {state.permissions.map((key) => {
            const active = view === key;
            const count = badgeCountFor(key);
            return (
              <button
                key={key}
                type="button"
                className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-[9px] px-[0.75rem] py-[0.4rem] text-left text-[0.88rem] font-bold transition-colors min-[861px]:w-full min-[861px]:border-l-[3px] ${
                  active
                    ? 'bg-tint text-brand min-[861px]:border-brand'
                    : 'text-mute hover:bg-tint hover:text-brand min-[861px]:border-transparent'
                }`}
                aria-current={active ? 'page' : undefined}
                onClick={() => go(key)}
              >
                <span className="flex items-center gap-[0.6rem]">
                  <Icon name={NAV[key].icon} />
                  {NAV[key].label}
                </span>
                {count > 0 ? (
                  <span className="rounded-full bg-brand px-1.5 py-0.5 text-[0.7rem] font-extrabold leading-none text-white">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}

          <div className="mt-auto hidden border-t border-line pt-2.5 min-[861px]:block">
            <div className="flex items-center gap-[0.55rem] px-1.5 pb-2">
              <span className="grid size-[34px] flex-none place-items-center rounded-full bg-brand text-[0.8rem] font-extrabold text-white">
                {initials(state.user.name)}
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <b className="block text-[0.85rem] leading-[1.2]">
                  {state.user.name}
                </b>
                <small>{state.user.role}</small>
              </span>
            </div>
            <button
              type="button"
              className={buttonClass('outline', { small: true, extra: 'w-full' })}
              onClick={() => void logout()}
            >
              <Icon name="log-out" />
              Sign out
            </button>
          </div>
        </nav>

        <main className="min-w-0 px-4 py-5 min-[701px]:p-6 min-[1100px]:px-8 min-[1100px]:py-6">
          {/* Standardized Enterprise Top Header Bar */}
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-[0_4px_18px_rgba(14,26,48,0.04)]">
            <div className="flex items-center gap-3">
              <p className="text-[0.86rem] text-mute">
                Staff Portal <span className="mx-1.5 text-line">/</span>
                <b className="text-ink">{NAV[view].label}</b>
              </p>
              <span className="hidden h-4 w-px bg-line sm:inline-block" />
              <span className="hidden items-center gap-1.5 rounded-full bg-[#f4f7fc] px-3 py-1 text-[0.78rem] font-bold text-ink sm:inline-flex">
                <span className="size-2 rounded-full bg-ok" />
                {nowLabel || 'Live'}
              </span>
            </div>

            <div className="ml-auto flex items-center gap-2.5">
              <div className="relative hidden sm:flex items-center">
                <span className="pointer-events-none absolute left-3 text-mute">
                  <Icon name="search" />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!searchOpen) setSearchOpen(true);
                  }}
                  placeholder="Search portal..."
                  aria-label="Search portal"
                  className="w-[175px] rounded-xl border border-line bg-page py-1.5 pl-9 pr-14 text-[0.82rem] font-semibold text-ink placeholder:text-mute transition focus:w-[230px] focus:border-brand focus:bg-white focus:outline-none lg:w-[220px] lg:focus:w-[260px]"
                />
                <kbd className="pointer-events-none absolute right-2.5 hidden rounded border border-line bg-white px-1.5 py-0.5 text-[0.66rem] font-extrabold text-mute lg:inline">
                  Ctrl+K
                </kbd>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(true);
                }}
                aria-label="Search portal"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-page px-2.5 py-1.5 text-[0.8rem] font-bold text-mute transition hover:border-brand hover:text-brand sm:hidden"
              >
                <Icon name="search" />
              </button>

              <a
                href={getWebsiteOrigin()}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 rounded-xl border border-line bg-page px-3 py-1.5 text-[0.8rem] font-bold text-ink transition hover:border-brand hover:text-brand md:inline-flex"
              >
                <Icon name="globe" />
                View Website
              </a>

              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[0.76rem] font-bold text-emerald-800 lg:inline-flex">
                <span className="size-2 rounded-full bg-emerald-600" />
                System Online
              </span>

              {/* Dark / Light Mode Toggle */}
              <button
                type="button"
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={dark ? 'Light mode' : 'Dark mode'}
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-page px-3 py-1.5 text-[0.8rem] font-bold text-ink transition hover:border-brand hover:text-brand"
              >
                <Icon name={dark ? 'sun' : 'moon'} />
                <span className="hidden sm:inline">
                  {dark ? 'Light' : 'Dark'}
                </span>
              </button>

              {/* Live Notification Bell */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative grid size-9 place-items-center rounded-xl border border-line bg-page text-ink transition hover:border-brand hover:text-brand"
                >
                  <Icon name="bell" />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[0.68rem] font-extrabold leading-[18px] text-white">
                      {unreadCount}
                    </span>
                  ) : null}
                </button>

                {notifOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-2 w-[min(92vw,370px)] rounded-2xl border border-line bg-white p-4 shadow-[0_18px_48px_rgba(14,26,48,0.16)]">
                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-2.5">
                      <strong className="text-[0.95rem]">
                        Requests &amp; Alerts ({notifications.length})
                      </strong>
                      {unreadCount > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setSeenIds(notifications.map((item) => item.id))
                          }
                          className="text-[0.78rem] font-bold text-brand hover:underline"
                        >
                          Mark all seen
                        </button>
                      ) : null}
                    </div>

                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-[0.88rem] text-mute">
                        No pending requests or alerts.
                      </p>
                    ) : (
                      <div className="max-h-[320px] divide-y divide-line overflow-y-auto">
                        {notifications.map((item) => {
                          const isUnread = !seenIds.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSeenIds((prev) =>
                                  prev.includes(item.id)
                                    ? prev
                                    : [...prev, item.id],
                                );
                                setNotifOpen(false);
                                go(item.area);
                              }}
                              className={`flex w-full items-start gap-2.5 rounded-lg px-2 py-2.5 text-left transition hover:bg-tint ${
                                isUnread ? 'bg-tint/40' : ''
                              }`}
                            >
                              <span
                                className={`mt-0.5 grid size-7 flex-none place-items-center rounded-lg ${
                                  item.urgent
                                    ? 'bg-danger-bg text-danger'
                                    : 'bg-tint text-brand'
                                }`}
                              >
                                <Icon
                                  name={
                                    item.urgent ? 'triangle-alert' : 'bell'
                                  }
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[0.72rem] font-extrabold uppercase tracking-wider text-brand">
                                  {item.tag}
                                </span>
                                <span className="block truncate text-[0.86rem] font-semibold text-ink">
                                  {item.title}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {/* User Profile Pill with Sign out Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  aria-expanded={profileOpen}
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border border-line bg-page px-2.5 py-1 text-left transition hover:border-brand"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-brand text-[0.72rem] font-extrabold text-white">
                    {initials(state.user.name)}
                  </span>
                  <div className="hidden leading-tight sm:block">
                    <div className="text-[0.8rem] font-bold text-ink">
                      {state.user.name}
                    </div>
                    <div className="text-[0.68rem] font-semibold text-brand">
                      {state.user.role}
                    </div>
                  </div>
                </button>

                {profileOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-2 w-[230px] rounded-2xl border border-line bg-white p-3 shadow-[0_18px_48px_rgba(14,26,48,0.16)]">
                    <div className="border-b border-line pb-2.5">
                      <div className="text-[0.88rem] font-bold text-ink">
                        {state.user.name}
                      </div>
                      <div className="text-[0.76rem] text-mute">
                        {state.user.email}
                      </div>
                      <span className="mt-1 inline-block rounded-full bg-tint px-2 py-0.5 text-[0.7rem] font-bold text-brand">
                        {state.user.role}
                      </span>
                    </div>
                    <a
                      href={getWebsiteOrigin()}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setProfileOpen(false)}
                      className="mt-2.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[0.86rem] font-bold text-ink transition hover:bg-tint hover:text-brand md:hidden"
                    >
                      <Icon name="globe" />
                      <span>View Website</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        void logout();
                      }}
                      className="mt-1.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[0.86rem] font-bold text-danger transition hover:bg-danger-bg"
                    >
                      <Icon name="log-out" />
                      <span>Sign out</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          {view === 'dash' ? <Dashboard {...viewProps} /> : null}
          {view === 'notes' ? <NotebookView {...viewProps} /> : null}
          {view === 'site' ? <WebsiteView {...viewProps} /> : null}
          {view === 'prt' ? <PartnersManageView {...viewProps} /> : null}
          {view === 'news' ? <WhatsNewView {...viewProps} /> : null}
          {view === 'team' ? <TeamView {...viewProps} /> : null}
          {view === 'prj' ? <ProjectsView {...viewProps} /> : null}
          {view === 'pay' ? <PaymentsView {...viewProps} /> : null}
          {view === 'cus' ? <CustomersView {...viewProps} /> : null}
          {view === 'stu' || view === 'app' || view === 'req' ? (
            <PipelineView
              {...viewProps}
              kind={view}
              filter={filters[view]}
              onFilter={(next) =>
                setFilters((current) => ({ ...current, [view]: next }))
              }
              onOpen={(id) => setDrawer({ kind: view, id })}
            />
          ) : null}
        </main>
      </div>

      <Drawer
        state={state}
        target={drawer}
        busy={busy}
        run={run}
        onClose={() => setDrawer(null)}
      />

      {/* Global Ctrl+K Command Palette */}
      {searchOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/55 p-4 pt-[10vh] backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Global Quick Search"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="w-full max-w-[600px] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Icon name="search" />
              <input
                autoFocus
                type="search"
                placeholder="Search projects, customers, invoices, team, or pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-0 bg-transparent p-0 text-[0.95rem] outline-none focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg border border-line px-2 py-0.5 text-[0.75rem] font-bold text-mute hover:text-ink"
              >
                Esc
              </button>
            </div>
            <div className="max-h-[360px] divide-y divide-line overflow-y-auto p-2">
              {(() => {
                const q = searchQuery.trim().toLowerCase();
                const items: {
                  id: string;
                  category: string;
                  title: string;
                  sub: string;
                  area: ViewKey;
                }[] = [];

                state.permissions.forEach((k) => {
                  items.push({
                    id: `nav-${k}`,
                    category: 'Page',
                    title: NAV[k].label,
                    sub: 'Jump to section',
                    area: k,
                  });
                });
                if (allowed('prj')) {
                  state.data.projects.forEach((p) =>
                    items.push({
                      id: `prj-${p.id}`,
                      category: 'Project',
                      title: p.name,
                      sub: `${p.customer} · ${p.stage} (${p.progress}%)`,
                      area: 'prj',
                    }),
                  );
                }
                if (allowed('cus')) {
                  state.data.customers.forEach((c) =>
                    items.push({
                      id: `cus-${c.id}`,
                      category: 'Customer',
                      title: c.name,
                      sub: `${c.sector} · ${c.contact}`,
                      area: 'cus',
                    }),
                  );
                }
                if (allowed('pay')) {
                  state.data.invoices.forEach((inv) =>
                    items.push({
                      id: `pay-${inv.id}`,
                      category: 'Invoice',
                      title: `${inv.number} — ${inv.customer}`,
                      sub: `${inv.description} · ${inv.amount.toLocaleString()} ETB`,
                      area: 'pay',
                    }),
                  );
                }
                if (allowed('team')) {
                  state.data.team.forEach((m) =>
                    items.push({
                      id: `team-${m.id}`,
                      category: 'Team',
                      title: m.name,
                      sub: `${m.title} · ${m.role}`,
                      area: 'team',
                    }),
                  );
                }

                const filtered = q
                  ? items.filter((item) =>
                      `${item.title} ${item.sub} ${item.category}`
                        .toLowerCase()
                        .includes(q),
                    )
                  : items.slice(0, 10);

                if (filtered.length === 0) {
                  return (
                    <p className="py-8 text-center text-[0.9rem] text-mute">
                      No matching records found.
                    </p>
                  );
                }

                return filtered.slice(0, 14).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      go(item.area);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-tint"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-ink">
                        {item.title}
                      </div>
                      <div className="truncate text-[0.8rem] text-mute">
                        {item.sub}
                      </div>
                    </div>
                    <span className="rounded-full bg-page px-2.5 py-0.5 text-[0.72rem] font-extrabold text-brand">
                      {item.category}
                    </span>
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>
      ) : null}

      <HibretToast message={toastMessage} onClose={() => setToastMessage('')} />
    </>
  );
}
