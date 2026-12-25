import { useState, type FormEvent } from 'react';
import { Icon } from './Icon';

function HibretLogo() {
  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-[#2f5bff]/35 to-[#078930]/25 blur-xl"
      />
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Hibret Software Solutions logo"
        className="relative drop-shadow-[0_10px_22px_rgba(30,64,175,0.28)]"
      >
        <defs>
          <linearGradient id="hibret-bg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2f5bff" />
            <stop offset="55%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#078930" />
          </linearGradient>
          <linearGradient id="hibret-ring" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#hibret-bg)" />
        <rect x="5" y="5" width="54" height="54" rx="15" stroke="url(#hibret-ring)" strokeWidth="1.5" />
        {/* Interlocking unity nodes + H monogram */}
        <path
          d="M21 19V45M43 19V45M21 32H43"
          stroke="#FFFFFF"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="19" r="3" fill="#FCDD09" />
        <circle cx="43" cy="45" r="3" fill="#6EE7B7" />
      </svg>
    </div>
  );
}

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
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-5 py-10 bg-white text-[#0e1a30]">
      {/* Soft Ambient Mesh Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-gradient-to-r from-[#2f5bff]/10 via-[#60a5fa]/10 to-[#078930]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#2f5bff]/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-[#078930]/[0.06] blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Top Welcome & Custom Logo */}
        <div className="flex flex-col items-center text-center mb-7">
          <HibretLogo />
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#dce6fb] bg-[#f4f7ff] px-3.5 py-1 text-[11.5px] font-semibold text-[#1f44d4]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#078930]" />
            Hibret Software Solutions
          </div>
          <h1 className="mt-3 text-[28px] sm:text-[31px] font-extrabold tracking-[-0.03em] text-[#0e1a30]">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-[#2f5bff] to-[#078930] bg-clip-text text-transparent">
              Hibret Software
            </span>
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#5c6b84]">
            Executive, Co-Founder &amp; Staff Operations Portal
          </p>
        </div>

        {/* Elevated Login Card */}
        <section
          aria-label="Portal sign in"
          className="overflow-hidden rounded-[26px] border border-[#dce3f1] bg-white/95 backdrop-blur-sm shadow-[0_28px_70px_rgba(14,26,48,0.10)]"
        >
          {/* Top Brand Tricolor Accent Strip */}
          <div className="flex h-1.5 w-full">
            <span className="flex-1 bg-[#078930]" />
            <span className="flex-1 bg-[#FCDD09]" />
            <span className="flex-1 bg-[#DA121A]" />
          </div>

          <div className="p-8 sm:p-9">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-[21px] font-extrabold tracking-[-0.02em] text-[#0e1a30]">
                  Sign in
                </h2>
                <p className="text-[13px] text-[#5b6a82] mt-0.5">
                  Enter your authorized credentials
                </p>
              </div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#eef3ff] text-[#2f5bff] border border-[#dbe5ff]">
                <Icon name="shield-check" />
              </span>
            </div>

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
                    className="w-full rounded-[13px] border border-[#d7e0ef] bg-[#f8faff] pl-10 pr-4 py-3 text-[14px] text-[#0e1a30] placeholder:text-[#8a98b0] outline-none transition focus:border-[#2f5bff] focus:bg-white focus:ring-4 focus:ring-[#2f5bff]/10"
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
                    className="w-full rounded-[13px] border border-[#d7e0ef] bg-[#f8faff] pl-4 pr-11 py-3 text-[14px] text-[#0e1a30] placeholder:text-[#8a98b0] outline-none transition focus:border-[#2f5bff] focus:bg-white focus:ring-4 focus:ring-[#2f5bff]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-[#6d7c96] hover:bg-[#e8eef9] hover:text-[#0e1a30] transition cursor-pointer"
                  >
                    <Icon name="eye" />
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[13px] border border-[#fecdd3] bg-[#fff1f2] px-3.5 py-2.5 text-[13px] font-medium text-[#be123c]"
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
                className="w-full mt-1 inline-flex items-center justify-center gap-2 rounded-[13px] bg-gradient-to-r from-[#2f5bff] via-[#224be0] to-[#1e40af] px-4 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_12px_26px_rgba(47,91,255,0.32)] transition-all hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>{sending ? 'Signing in...' : 'Sign in to Portal'}</span>
                {!sending && <Icon name="arrow-right" />}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#e8eef7] flex items-center justify-center gap-2 text-[12px] text-[#6c7b93]">
              <Icon name="shield-check" />
              <span>Protected by role-based access &amp; signed sessions</span>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-[12px] text-[#7c8aa3]">
          &copy; {new Date().getFullYear()} Hibret Software Solutions &bull; Addis Ababa
        </p>
      </div>
    </div>
  );
}
