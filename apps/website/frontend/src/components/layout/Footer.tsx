import Link from 'next/link';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
} from '@/content/site';
import { useSiteContent } from '@/content/SiteContentContext';
import { Icon } from '@/components/ui/Icon';

const EXPLORE = [
  { href: '#developed', label: 'What we developed' },
  { href: '#services', label: 'Services' },
  { href: '#finder', label: 'Our work' },
  { href: '#partners', label: 'Partners' },
  { href: '#academy', label: 'Academy' },
];

const FOOTER_SOCIALS = [
  {
    name: 'Telegram',
    icon: 'Send',
    href: 'https://t.me',
    color: 'hover:bg-[#229ED9] hover:border-[#229ED9]',
  },
  {
    name: 'Facebook',
    icon: 'Facebook',
    href: 'https://facebook.com',
    color: 'hover:bg-[#1877F2] hover:border-[#1877F2]',
  },
  {
    name: 'YouTube',
    icon: 'Youtube',
    href: 'https://youtube.com',
    color: 'hover:bg-[#FF0000] hover:border-[#FF0000]',
  },
  {
    name: 'Email',
    icon: 'Mail',
    href: `mailto:${CONTACT_EMAIL}`,
    color: 'hover:bg-brand hover:border-brand',
  },
];

export function Footer() {
  const { texts } = useSiteContent();
  const phone = texts.contactPhone || CONTACT_PHONE_DISPLAY;
  const email = texts.contactEmail || CONTACT_EMAIL;

  return (
    <footer className="relative overflow-hidden border-t-4 border-brand bg-gradient-to-br from-[#0d152a] via-[#131f42] to-[#0a2a38] pb-8 pt-14 text-white">
      <div className="wrap grid gap-10 min-[761px]:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
        <div>
          <div className="flex items-center gap-2.5 text-[1.25rem] font-extrabold text-white">
            <span className="grid size-10 flex-none place-items-center rounded-[11px] bg-gradient-to-br from-[#2f5bff] to-[#078930] text-[1.15rem] font-extrabold text-white shadow-md">
              {(texts.brandName || 'H').slice(0, 1).toUpperCase()}
            </span>
            <span>
              {texts.brandName || 'Hibret'}
              <small className="block text-[0.74rem] font-semibold tracking-normal text-[#93c5fd]">
                {texts.brandTagline || 'Software Solutions'}
              </small>
            </span>
          </div>

          <p className="mt-3.5 max-w-[34ch] text-[0.94rem] leading-relaxed text-slate-300">
            {texts.footerTagline ||
              'Build. Integrate. Support. Train. Practical software, AI solutions and technology training built in Ethiopia.'}
          </p>

          <div className="mt-5">
            <span className="block text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-slate-400">
              Follow &amp; Connect
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {FOOTER_SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={
                    social.href.startsWith('http') ? 'noreferrer' : undefined
                  }
                  aria-label={social.name}
                  title={social.name}
                  className={`grid size-10 place-items-center rounded-xl border border-white/15 bg-white/10 text-white transition duration-200 hover:-translate-y-0.5 ${social.color}`}
                >
                  <Icon name={social.icon} className="size-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <strong className="block text-[0.76rem] font-extrabold uppercase tracking-[0.12em] text-[#93c5fd]">
            Explore
          </strong>
          <nav
            className="mt-3.5 grid gap-2.5 text-[0.94rem] text-slate-300"
            aria-label="Footer"
          >
            {EXPLORE.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="w-fit transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div>
          <strong className="block text-[0.76rem] font-extrabold uppercase tracking-[0.12em] text-[#93c5fd]">
            Partners &amp; Portal
          </strong>
          <nav className="mt-3.5 grid gap-2.5 text-[0.94rem] text-slate-300">
            <Link
              href="/partner?mode=signup"
              className="w-fit transition-colors hover:text-white"
            >
              Become a partner
            </Link>
            <Link
              href="/partner?mode=signin"
              className="w-fit transition-colors hover:text-white"
            >
              Partner Sign In
            </Link>
            <a
              href={
                process.env.NEXT_PUBLIC_PORTAL_URL ||
                (process.env.NODE_ENV === 'production'
                  ? '/portal'
                  : 'http://127.0.0.1:3001')
              }
              className="w-fit font-semibold text-[#93c5fd] transition-colors hover:text-white"
            >
              Admin / Staff Portal
            </a>
            <a
              href="#planner"
              className="w-fit transition-colors hover:text-white"
            >
              Plan a project
            </a>
            <a
              href="#join"
              className="w-fit transition-colors hover:text-white"
            >
              Careers &amp; Internships
            </a>
          </nav>
        </div>

        <div>
          <strong className="block text-[0.76rem] font-extrabold uppercase tracking-[0.12em] text-[#93c5fd]">
            Contact
          </strong>
          <div className="mt-3.5 grid gap-2.5 text-[0.94rem] text-slate-300 [overflow-wrap:anywhere]">
            <a
              href={CONTACT_PHONE_HREF}
              className="inline-flex w-fit items-center gap-2 transition-colors hover:text-white"
            >
              <Icon name="Phone" className="size-4 text-[#93c5fd]" />
              <span>{phone}</span>
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex w-fit items-center gap-2 transition-colors hover:text-white"
            >
              <Icon name="Mail" className="size-4 text-[#93c5fd]" />
              <span>{email}</span>
            </a>
            <a
              href="#contact"
              className="mt-2 inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-[#2f5bff] to-[#078930] px-4 py-2.5 text-[0.88rem] font-bold text-white shadow-md transition hover:opacity-95"
            >
              <span>{texts.headerCta || 'Start a project'}</span>
              <Icon name="ArrowUp" className="size-4 rotate-45" />
            </a>
          </div>
        </div>
      </div>

      <div className="wrap mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-6 text-[0.86rem] text-slate-400">
        <span>© {new Date().getFullYear()} Hibret Software Solutions</span>
        <span>Built in Ethiopia · Web, Inventory, Cargo &amp; E-commerce</span>
      </div>
    </footer>
  );
}
