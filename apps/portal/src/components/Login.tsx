'use client';

import { useState, type FormEvent } from 'react';
import { Icon } from './Icon';
import { DEMO_PASSWORD, DEMO_USERS } from '@/lib/portal';

const HERO_POINTS = [
  { icon: 'globe', text: 'Edit website text and images' },
  { icon: 'graduation-cap', text: 'Follow up students and interns' },
  { icon: 'building-2', text: 'Answer requests to build systems or train teams' },
  { icon: 'kanban', text: 'Track projects from plan to delivery' },
  { icon: 'wallet', text: 'Invoices and payments in one view' },
  { icon: 'shield-check', text: 'Role-based access' },
] as const;

export function Login({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState('tibebu@hibretcore.demo');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setError('');
    setSending(true);
    try {
      await onLogin(email.trim().toLowerCase(), password);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign in failed.');
      setSending(false);
    }
  };

  return (
    <div id="login">
      <section className="hero">
        <div className="lg">
          <span className="mark">H</span>
          <span>
            Hibret<small>Software Solutions Portal</small>
          </span>
        </div>
        <div>
          <h1>Everything your team runs, in one place</h1>
          <p>
            Manage the website, the team, students, interns, job applicants and
            organisation requests. Each person sees only what their role
            allows.
          </p>
          <ul>
            {HERO_POINTS.map((point) => (
              <li key={point.text}>
                <Icon name={point.icon} />
                {point.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="flag" />
      </section>

      <section className="fm">
        <form className="card" onSubmit={submit}>
          <div className="lg fl">
            <span className="mark">H</span>
            <span>
              Hibret<small>Software Solutions Portal</small>
            </span>
          </div>
          <h2>Sign in</h2>
          <p className="m">Hibret Software Solutions Portal. Demo with mock data.</p>

          <label htmlFor="em">Work email</label>
          <input
            id="em"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="pw">Password</label>
          <input
            id="pw"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          <p className="er" id="er" role="alert">
            {error}
          </p>

          <button
            type="submit"
            className="btn"
            style={{ width: '100%', marginTop: '.4rem' }}
            disabled={sending}
          >
            {sending ? 'Signing in...' : 'Sign in'}
          </button>

          <label style={{ marginTop: '1.2rem' }}>
            Try a role (password {DEMO_PASSWORD})
          </label>
          <div className="dm">
            {DEMO_USERS.map((demo) => (
              <button
                key={demo.role}
                type="button"
                className="ch"
                onClick={() => {
                  setEmail(demo.email);
                  setPassword(DEMO_PASSWORD);
                  setError('');
                }}
              >
                {demo.role}
                <small>{demo.name}</small>
              </button>
            ))}
          </div>
        </form>
      </section>
    </div>
  );
}
