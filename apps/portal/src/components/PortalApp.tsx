'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, portalApi, setToken } from '@/lib/api';
import { initials, NAV, todayIso } from '@/lib/portal';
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
      <div id="login">
        <section className="fm">
          <p className="m">Loading portal...</p>
        </section>
      </div>
    );
  }

  if (status === 'out' || !state) {
    return (
      <>
        <Login onLogin={login} />
        <div
          id="ts"
          className={toastMessage ? 'on' : undefined}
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
      <div id="app" className="on">
        <nav className="sd" aria-label="Portal">
          <div className="lg">
            <span className="mark">H</span>
            <span>
              Hibret<small>Software Solutions Portal</small>
            </span>
          </div>
          {state.permissions.map((key) => (
            <button
              key={key}
              type="button"
              className={`nv${view === key ? ' on' : ''}`}
              aria-current={view === key ? 'page' : undefined}
              onClick={() => go(key)}
            >
              <Icon name={NAV[key].icon} />
              {NAV[key].label}
            </button>
          ))}
        </nav>

        <main>
          <header className="top">
            <span className="m">
              Internal staff portal. Demo data saves to the API and resets when
              the API restarts.
            </span>
            <div className="who">
              <span className="av">{initials(state.user.name)}</span>
              <span>
                <b>{state.user.name}</b>
                <small>{state.user.role}</small>
              </span>
              <button
                type="button"
                className="btn o"
                onClick={() => void logout()}
              >
                <Icon name="log-out" />
                Sign out
              </button>
            </div>
          </header>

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
        className={toastMessage ? 'on' : undefined}
        role="status"
        aria-live="polite"
      >
        {toastMessage}
      </div>
    </>
  );
}
