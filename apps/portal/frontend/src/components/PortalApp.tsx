'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, portalApi, setToken } from '@/lib/api';
import { initials, NAV, todayIso } from '@/lib/portal';
import { buttonClass } from '@/lib/ui';
import type {
  PipelineKind,
  PortalState,
  ViewKey,
  ViewProps,
} from '@/lib/types';
import { Drawer } from './Drawer';
import { Icon } from './Icon';
import { Login } from './Login';
import { CustomersView } from './views/CustomersView';
import { Dashboard } from './views/Dashboard';
import { PaymentsView } from './views/PaymentsView';
import { PipelineView } from './views/PipelineView';
import { ProjectsView } from './views/ProjectsView';
import { TeamView } from './views/TeamView';
import { WebsiteView } from './views/WebsiteView';

export interface PipelineFilter {
  status: string;
  query: string;
}

const EMPTY_FILTERS: Record<PipelineKind, PipelineFilter> = {
  stu: { status: 'All', query: '' },
  app: { status: 'All', query: '' },
  req: { status: 'All', query: '' },
};

const TOAST_CLASS =
  'pointer-events-none fixed bottom-[calc(1.2rem+env(safe-area-inset-bottom,0px))] left-1/2 z-30 -translate-x-1/2 rounded-[10px] bg-ink px-[1.1rem] py-[0.7rem] text-page shadow-[0_10px_24px_#0e1a3033] transition-opacity duration-200';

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

  const busyRef = useRef(false);
  const toastTimer = useRef<number | null>(null);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(''), 2200);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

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
        <div
          id="ts"
          className={`${TOAST_CLASS} ${toastMessage ? 'opacity-100' : 'opacity-0'}`}
          role="status"
          aria-live="polite"
        >
          {toastMessage}
        </div>
      </>
    );
  }

  const today = todayIso();
  const viewProps: ViewProps = { state, today, busy, run, toast, go };

  return (
    <>
      <div
        id="app"
        className="grid min-h-screen grid-cols-1 bg-page min-[861px]:grid-cols-[252px_minmax(0,1fr)]"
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
          className="flex items-center gap-[0.3rem] overflow-x-auto border-b border-line bg-white px-4 py-2 min-[861px]:sticky min-[861px]:top-0 min-[861px]:flex min-[861px]:h-screen min-[861px]:flex-col min-[861px]:items-stretch min-[861px]:gap-1 min-[861px]:overflow-y-auto min-[861px]:border-b-0 min-[861px]:border-r min-[861px]:px-4 min-[861px]:py-5"
          aria-label="Portal"
        >
          <div className="mb-6 hidden items-center gap-[0.6rem] text-[1.2rem] font-extrabold min-[861px]:flex">
            <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-brand font-display text-[1.1rem] font-extrabold text-white">
              H
            </span>
            <span>
              Hibret
              <small className="font-medium">Software Solutions Portal</small>
            </span>
          </div>
          <p className="mb-1 hidden px-2 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-mute min-[861px]:block">
            Workspace
          </p>
          {state.permissions.map((key) => {
            const active = view === key;
            return (
              <button
                key={key}
                type="button"
                className={`flex shrink-0 items-center gap-[0.6rem] whitespace-nowrap rounded-[10px] px-[0.8rem] py-[0.55rem] text-left font-bold transition-colors min-[861px]:w-full min-[861px]:border-l-[3px] ${
                  active
                    ? 'bg-tint text-brand min-[861px]:border-brand'
                    : 'text-mute hover:bg-tint hover:text-brand min-[861px]:border-transparent'
                }`}
                aria-current={active ? 'page' : undefined}
                onClick={() => go(key)}
              >
                <Icon name={NAV[key].icon} />
                {NAV[key].label}
              </button>
            );
          })}

          <div className="mt-auto hidden border-t border-line pt-4 min-[861px]:block">
            <div className="flex items-center gap-[0.6rem] px-2 pb-3">
              <span className="grid size-[38px] flex-none place-items-center rounded-full bg-brand text-[0.84rem] font-extrabold text-white">
                {initials(state.user.name)}
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <b className="block text-[0.9rem] leading-[1.2]">
                  {state.user.name}
                </b>
                <small>{state.user.role}</small>
              </span>
            </div>
            <button
              type="button"
              className={buttonClass('outline', { extra: 'w-full' })}
              onClick={() => void logout()}
            >
              <Icon name="log-out" />
              Sign out
            </button>
          </div>
        </nav>

        <main className="min-w-0 px-4 py-5 min-[701px]:p-6 min-[1100px]:px-8 min-[1100px]:py-7">
          <div className="mb-5 hidden flex-wrap items-center justify-between gap-3 min-[861px]:flex">
            <p className="text-[0.86rem] text-mute">
              Staff portal <span className="mx-1 text-line">/</span>
              <b className="text-ink">{NAV[view].label}</b>
            </p>
            <p className="flex items-center gap-[0.4rem] rounded-full border border-line bg-white px-3 py-[0.3rem] text-[0.8rem] text-mute">
              <span className="size-2 rounded-full bg-ok" />
              Demo data is kept in API memory and resets on restart.
            </p>
          </div>

          {view === 'dash' ? <Dashboard {...viewProps} /> : null}
          {view === 'site' ? <WebsiteView {...viewProps} /> : null}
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

      <div
        id="ts"
        className={`${TOAST_CLASS} ${toastMessage ? 'opacity-100' : 'opacity-0'}`}
        role="status"
        aria-live="polite"
      >
        {toastMessage}
      </div>
    </>
  );
}
