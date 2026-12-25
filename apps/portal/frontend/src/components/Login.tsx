import { useState, type FormEvent } from 'react';
import { Icon } from './Icon';

const HERO_POINTS: Array<{ icon: Parameters<typeof Icon>[0]['name']; title: string; detail: string }> = [
  { icon: 'globe', title: 'Live Website Control', detail: 'Update content, services & partners in real time' },
  { icon: 'graduation-cap', title: 'Students & Interns', detail: 'Track cohorts, training & mentorship progress' },
  { icon: 'building-2', title: 'Client Requests', detail: 'Manage proposals, referrals & build inquiries' },
  { icon: 'kanban', title: 'Project Delivery', detail: 'Requirements, designs, stamps & milestones' },
  { icon: 'wallet', title: 'Invoices & Balances', detail: 'Automated partial payments & remaining due' },
  { icon: 'shield-check', title: 'Role-Based Access', detail: 'Co-founder, team lead & private workspaces' },
];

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
    <div className="min-h-screen grid grid-cols-1 min-[861px]:grid-cols-[1.15fr_0.85fr] bg-[#f4f7fc]">
      {/* Left Executive Brand Showcase */}
      <aside className="hidden min-[861px]:flex relative overflow-hidden flex-col justify-between px-12 py-11 bg-gradient-to-br from-[#0c1428] via-[#132347] to-[#0b253a] text-white">
        {/* Ambient Radial Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#2f5bff]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 -right-24 h-80 w-80 rounded-full bg-[#078930]/20 blur-3xl"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-[12px] bg-gradient-to-br from-[#2f5bff] to-[#078930] text-white flex items-center justify-center font-extrabold text-[19px] shadow-[0_10px_25px_rgba(47,91,255,0.45)] ring-1 ring-white/20">
            H
          </div>
          <div>
            <div className="text-[17px] font-bold tracking-[-0.015em] text-white">
              Hibret Software Solutions
            </div>
            <div className="text-[12.5px] text-slate-300">
              Executive &amp; Operations Portal
            </div>
          </div>
        </div>

        {/* Hero Copy + Capability Cards */}
        <div className="relative z-10 max-w-[540px] my-auto py-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11.5px] font-semibold tracking-wide text-blue-200 mb-5 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Unified Operations Workspace
          </div>

          <h1 className="text-[40px] leading-[1.1] tracking-[-0.03em] font-extrabold text-white">
            Everything your team runs,{' '}
            <span className="bg-gradient-to-r from-[#7ca2ff] via-[#a5c0ff] to-[#6ee7b7] bg-clip-text text-transparent">
              in one place.
            </span>
          </h1>

          <p className="text-[15px] leading-relaxed text-slate-300 mt-4 mb-7 max-w-[480px]">
            Manage the live website, co-founder &amp; team hierarchy, students, partner commissions, project delivery, and invoices with role-based security.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {HERO_POINTS.map((item) => (
              <div
                key={item.title}
                className="group rounded-[14px] border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-md transition-colors hover:bg-white/[0.1]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#2f5bff]/25 text-[#8fb0ff] ring-1 ring-white/10">
                    <Icon name={item.icon} />
                  </span>
                  <div className="text-[13px] font-semibold text-white leading-tight">
                    {item.title}
                  </div>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-snug text-slate-300/90">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Ethiopian Tricolor Accent + Tagline */}
        <div className="relative z-10 flex items-center justify-between gap-6">
          <div className="flex flex-1 h-1.5 rounded-full overflow-hidden bg-white/10 max-w-[320px]">
            <span className="flex-1 bg-[#078930]" />
            <span className="flex-1 bg-[#FCDD09]" />
            <span className="flex-1 bg-[#DA121A]" />
          </div>
          <span className="text-[11.5px] font-medium text-slate-400">
            Addis Ababa &bull; Hibret Core
          </span>
        </div>
      </aside>

      {/* Right Sign-in Panel */}
      <main className="flex flex-col items-center justify-center px-6 py-10 bg-gradient-to-b from-[#f8faff] to-[#eef3fb]">
        {/* Mobile Brand Header */}
        <div className="flex min-[861px]:hidden items-center gap-3 mb-7">
          <div className="w-10 h-10 rounded-[11px] bg-gradient-to-br from-[#2f5bff] to-[#078930] text-white flex items-center justify-center font-extrabold text-[17px] shadow-[0_8px_20px_rgba(47,91,255,0.3)]">
            H
          </div>
          <div>
            <div className="text-[16px] font-bold text-[#0e1a30]">Hibret Software</div>
            <div className="text-[12px] text-[#55637a]">Operations Portal</div>
          </div>
        </div>

        <section
          aria-label="Portal sign in"
          className="w-full max-w-[420px] rounded-[24px] border border-[#dce3f1] bg-white p-8 shadow-[0_24px_60px_rgba(14,26,48,0.10)]"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#eef3ff] border border-[#d6e2ff] px-3 py-1 text-[11.5px] font-semibold text-[#1f44d4] mb-4">
            <Icon name="shield-check" />
            Authorized Access
          </div>

          <h2 className="text-[24px] font-extrabold tracking-[-0.025em] text-[#0e1a30]">
            Welcome back
          </h2>
          <p className="text-[13.5px] text-[#55637a] mt-1 mb-6 leading-relaxed">
            Sign in with your Hibret co-founder or staff credentials to continue.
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
      </main>
    </div>
  );
}
