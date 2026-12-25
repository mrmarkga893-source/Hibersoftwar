import { useState, type FormEvent } from 'react';
import { Icon } from './Icon';

export function Login({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSending(true);
    try {
      await onLogin(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10 bg-gradient-to-b from-white via-[#f7f9fe] to-[#eef3fb] text-[#0e1a30]">
      {/* Top Welcome Brand Header */}
      <div className="flex flex-col items-center text-center mb-7">
        <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#2f5bff] to-[#1e40af] text-white flex items-center justify-center font-extrabold text-[21px] shadow-[0_12px_28px_rgba(47,91,255,0.28)] mb-3.5">
          H
        </div>
        <h1 className="text-[26px] sm:text-[28px] font-extrabold tracking-[-0.025em] text-[#0e1a30]">
          Welcome to Hibret Software
        </h1>
        <p className="text-[13.5px] text-[#5c6b84] mt-1">
          Staff &amp; Co-Founder Operations Portal
        </p>
      </div>

      {/* Centered Login Card */}
      <section
        aria-label="Portal sign in"
        className="w-full max-w-[420px] rounded-[24px] border border-[#dce3f1] bg-white p-8 shadow-[0_24px_60px_rgba(14,26,48,0.08)]"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#eef3ff] border border-[#d6e2ff] px-3 py-1 text-[11.5px] font-semibold text-[#1f44d4] mb-4">
          <Icon name="shield-check" />
          Authorized Access
        </div>

        <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#0e1a30]">
          Sign in
        </h2>
        <p className="text-[13.5px] text-[#55637a] mt-1 mb-6 leading-relaxed">
          Enter your credentials to access your workspace.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-[12.5px] font-semibold text-[#1e2d47] mb-1.5"
              htmlFor="em"
            >
              Work email or username
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c8ba4]">
                <Icon name="user" />
              </span>
              <input
                id="em"
                type="text"
                autoComplete="username"
                placeholder="name@hibret.com or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-[12px] border border-[#d7e0ef] bg-[#f8faff] pl-10 pr-3.5 py-2.5 text-[14px] text-[#0e1a30] placeholder:text-[#8a98b0] outline-none transition focus:border-[#2f5bff] focus:bg-white focus:ring-4 focus:ring-[#2f5bff]/10"
              />
            </div>
          </div>

          <div>
            <label
              className="block text-[12.5px] font-semibold text-[#1e2d47] mb-1.5"
              htmlFor="pw"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="pw"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-[12px] border border-[#d7e0ef] bg-[#f8faff] pl-3.5 pr-11 py-2.5 text-[14px] text-[#0e1a30] placeholder:text-[#8a98b0] outline-none transition focus:border-[#2f5bff] focus:bg-white focus:ring-4 focus:ring-[#2f5bff]/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#6d7c96] hover:bg-[#e8eef9] hover:text-[#0e1a30] transition cursor-pointer"
              >
                <Icon name="eye" />
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[12px] border border-[#fecdd3] bg-[#fff1f2] px-3.5 py-2.5 text-[13px] font-medium text-[#be123c]"
            >
              <span className="mt-0.5 shrink-0">
                <Icon name="triangle-alert" />
              </span>
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#2f5bff] to-[#1e40af] px-4 py-3 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(47,91,255,0.28)] transition hover:brightness-105 active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{sending ? 'Signing in...' : 'Sign in'}</span>
            {!sending && <Icon name="arrow-right" />}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#e8eef7] flex items-center justify-center gap-2 text-[12px] text-[#6c7b93]">
          <Icon name="shield-check" />
          <span>Protected by role-based access &amp; signed sessions</span>
        </div>
      </section>

      {/* Subtle Bottom Accent Bar */}
      <div className="mt-7 flex h-1 w-40 rounded-full overflow-hidden bg-[#e4eaf4]">
        <span className="flex-1 bg-[#078930]" />
        <span className="flex-1 bg-[#FCDD09]" />
        <span className="flex-1 bg-[#DA121A]" />
      </div>
    </div>
  );
}
