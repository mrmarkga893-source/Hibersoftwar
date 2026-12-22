import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
} from '@/content/site';

const EXPLORE = [
  { href: '#services', label: 'Services' },
  { href: '#finder', label: 'Our work' },
  { href: '#team', label: 'Team' },
  { href: '#academy', label: 'Academy' },
  { href: '#planner', label: 'Plan a project' },
];

export function Footer() {
  return (
    <footer>
      <div className="wrap grid gap-8 min-[761px]:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="logo">
            <span className="mark">H</span>
            <span>
              Hibret
              <small>Software Solutions</small>
            </span>
          </div>
          <p className="mt-3 max-w-[34ch] text-[0.94rem]">
            Build. Integrate. Support. Train. Software made for Ethiopian
            organisations.
          </p>
        </div>

        <div>
          <strong className="block text-[0.78rem] uppercase tracking-[0.1em] text-mute">
            Explore
          </strong>
          <nav className="mt-3 grid gap-2 text-[0.94rem]" aria-label="Footer">
            {EXPLORE.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="w-fit transition-colors hover:text-brand"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div>
          <strong className="block text-[0.78rem] uppercase tracking-[0.1em] text-mute">
            Contact
          </strong>
          <div className="mt-3 grid gap-2 text-[0.94rem] [overflow-wrap:anywhere]">
            <a
              href={CONTACT_PHONE_HREF}
              className="w-fit transition-colors hover:text-brand"
            >
              {CONTACT_PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="w-fit transition-colors hover:text-brand"
            >
              {CONTACT_EMAIL}
            </a>
            <a
              href="#contact"
              className="mt-1 w-fit font-bold text-brand hover:underline"
            >
              Start a project
            </a>
          </div>
        </div>
      </div>

      <div className="wrap mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-[0.86rem]">
        <span>© {new Date().getFullYear()} Hibret Software Solutions</span>
        <span>Made in Ethiopia</span>
      </div>
    </footer>
  );
}
