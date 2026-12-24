'use client';

import { useState, type FormEvent } from 'react';
import { Icon } from './Icon';
import { DEMO_PASSWORD, DEMO_USERS, initials } from '@/lib/portal';
import { buttonClass, cardClass } from '@/lib/ui';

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
    <div
      id="login"
      className="grid min-h-screen grid-cols-1 min-[861px]:grid-cols-[1.1fr_1fr]"
    >
      <section className="hidden flex-col justify-between gap-8 border-r border-line bg-white bg-[radial-gradient(#0e1a301f_1px,transparent_1px)] [background-size:24px_24px] p-10 text-ink min-[861px]:flex">
        <div className="flex items-center gap-[0.6rem] text-[1.2rem] font-extrabold">
          <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-brand font-display text-[1.1rem] font-extrabold text-white">
            H
          </span>
          <span>
            Hibret
            <small className="font-medium">Software Solutions Portal</small>
          </span>
        </div>
        <div>
          <h1 className="mb-4 text-[clamp(2rem,4vw,3rem)]">
            Everything your team runs, in one place
          </h1>
          <p className="text-mute">
            Manage the website, the team, students, interns, job applicants and
            organisation requests. Each person sees only what their role
            allows.
          </p>
          <ul className="mt-[1.2rem] list-none">
            {HERO_POINTS.map((point) => (
              <li
                key={point.text}
                className="flex gap-[0.6rem] py-[0.35rem] text-mute [&_.lucide]:text-brand"
              >
                <Icon name={point.icon} />
                {point.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="h-[6px] rounded-[3px] bg-[linear-gradient(90deg,#078930_33.3%,#fcdd09_33.3%_66.6%,#da121a_66.6%)]" />
      </section>

      <section className="grid place-items-center p-8">
        <form
          className={`${cardClass} w-full max-w-[440px]`}
          onSubmit={submit}
        >
          <div className="mb-4 flex items-center gap-[0.6rem] text-[1.2rem] font-extrabold min-[861px]:hidden">
            <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-brand font-display text-[1.1rem] font-extrabold text-white">
              H
            </span>
            <span>
              Hibret
              <small className="font-medium">Software Solutions Portal</small>
            </span>
          </div>
          <h2 className="text-[1.5rem] font-bold">Sign in</h2>
          <p className="text-mute">
            Hibret Software Solutions Portal. Demo with mock data.
          </p>

          <label htmlFor="em">Work email or username</label>
          <input
            id="em"
            type="text"
            placeholder="tibebu@hibretcore.demo or mworku"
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

          <p
            className="mt-[0.6rem] min-h-[1.4rem] font-bold text-danger"
            role="alert"
          >
            {error}
          </p>

          <button
            type="submit"
            className={buttonClass('primary', { extra: 'mt-[0.4rem] w-full' })}
            disabled={sending}
          >
            {sending ? 'Signing in...' : 'Sign in'}
          </button>

          <label className="mt-[1.2rem]">
            Try a role (password {DEMO_PASSWORD})
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 min-[701px]:grid-cols-2">
            {DEMO_USERS.map((demo) => {
              const active = email === demo.email;
              return (
                <button
                  key={demo.email}
                  type="button"
                  className={`flex items-center gap-[0.6rem] rounded-xl border px-[0.7rem] py-[0.5rem] text-left text-[0.86rem] transition ${
                    active
                      ? 'border-brand bg-tint text-brand'
                      : 'border-line bg-white hover:border-brand hover:bg-page'
                  }`}
                  aria-pressed={active}
                  onClick={() => {
                    setEmail(demo.email);
                    setPassword(DEMO_PASSWORD);
                    setError('');
                  }}
                >
                  <span
                    className={`grid size-8 flex-none place-items-center rounded-full text-[0.72rem] font-extrabold ${
                      active
                        ? 'bg-brand text-white'
                        : 'bg-tint text-brand'
                    }`}
                  >
                    {initials(demo.name)}
                  </span>
                  <span className="min-w-0">
                    <b className="block">{demo.role}</b>
                    <small>{demo.name}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </form>
      </section>
    </div>
  );
}
