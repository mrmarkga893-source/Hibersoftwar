'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from '@/content/site';
import { useSiteContent } from '@/content/SiteContentContext';
import { Icon } from '@/components/ui/Icon';

const EXPLORE_META: Record<string, { icon: string; desc: string }> = {
  '#vision': {
    icon: 'Eye',
    desc: 'Why we exist & automation goals',
  },
  '#join': {
    icon: 'Briefcase',
    desc: 'Explore new career opportunities',
  },
  '#partners': {
    icon: 'Sparkles',
    desc: 'Explore partnership opportunities',
  },
};

const PRIMARY_HREFS = new Set([
  '#whats-new',
  '#finder',
  '#developed',
  '#services',
  '#planner',
  '#hope',
  '#team',
  '#academy',
  '#contact',
]);

export function SiteHeader() {
  const { texts, navLinks } = useSiteContent();
  const [open, setOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [active, setActive] = useState('');
  const exploreRef = useRef<HTMLDivElement>(null);

  const allLinks = navLinks.length > 0 ? navLinks : NAV_LINKS;
  const primaryLinks = allLinks.filter((link) => PRIMARY_HREFS.has(link.href));
  const exploreLinks = allLinks.filter((link) => !PRIMARY_HREFS.has(link.href));

  // Keep all primary links on the main header bar; remaining links go in Explore.
  const topLinks =
    primaryLinks.length > 0 ? primaryLinks.slice(0, 9) : allLinks.slice(0, 9);
  const dropdownLinks =
    primaryLinks.length > 0
      ? [...primaryLinks.slice(9), ...exploreLinks]
      : allLinks.slice(9);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main section[id]'),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(`#${entry.target.id}`);
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setExploreOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (
        exploreRef.current &&
        !exploreRef.current.contains(event.target as Node)
      ) {
        setExploreOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  return (
    <header id="hdr" className="s">
        <nav className="wrap nav" aria-label="Main navigation">
          <a href="#top" className="logo" onClick={() => setOpen(false)}>
            <span className="mark">
              {(texts.brandName || 'H').slice(0, 1).toUpperCase()}
            </span>
            <span>
              {texts.brandName || 'Hibret'}
              <small>{texts.brandTagline || 'Software Solutions'}</small>
            </span>
          </a>

          <div
            id="links"
            className={`links items-center${open ? ' open' : ''}`}
          >
            {topLinks.map((link) => (
              <a
                key={`${link.href}-${link.label}`}
                href={link.href}
                className={active === link.href ? 'act' : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}

            {dropdownLinks.length > 0 && (
              <div
                ref={exploreRef}
                className="relative"
                onMouseEnter={() => {
                  if (window.innerWidth > 1180) setExploreOpen(true);
                }}
                onMouseLeave={() => {
                  if (window.innerWidth > 1180) setExploreOpen(false);
                }}
              >
                <button
                  type="button"
                  aria-expanded={exploreOpen}
                  onClick={() => setExploreOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 py-1 font-semibold text-ink transition hover:text-brand"
                >
                  <span>Explore</span>
                  <Icon
                    name="ChevronDown"
                    className={`size-4 transition-transform duration-200 ${
                      exploreOpen ? 'rotate-180 text-brand' : ''
                    }`}
                  />
                </button>

                {exploreOpen && (
                  <div className="left-0 top-full z-40 mt-2 w-full rounded-[20px] border border-line bg-white p-5 shadow-[0_24px_60px_rgba(18,24,42,0.14)] min-[1181px]:absolute min-[1181px]:left-1/2 min-[1181px]:w-[540px] min-[1181px]:-translate-x-1/2">
                    <div className="mb-3 flex items-center gap-2 border-b border-line pb-2.5 text-[0.75rem] font-extrabold uppercase tracking-[0.1em] text-brand">
                      <span className="h-3.5 w-1 rounded-full bg-brand" />
                      <span>Explore</span>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {dropdownLinks.map((link) => {
                        const meta = EXPLORE_META[link.href] ?? {
                          icon: 'Sparkles',
                          desc: 'View section on website',
                        };
                        return (
                          <a
                            key={`${link.href}-${link.label}`}
                            href={link.href}
                            onClick={() => {
                              setExploreOpen(false);
                              setOpen(false);
                            }}
                            className="group flex items-center justify-between gap-3 rounded-xl p-2.5 transition hover:bg-[#f4f7ff]"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="grid size-10 flex-none place-items-center rounded-xl bg-[#eef2ff] text-brand transition group-hover:bg-brand group-hover:text-white">
                                <Icon name={meta.icon} className="size-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="truncate text-[0.92rem] font-bold text-ink group-hover:text-brand">
                                  {link.label}
                                </div>
                                <div className="truncate text-[0.77rem] text-mute">
                                  {meta.desc}
                                </div>
                              </div>
                            </div>
                            <Icon
                              name="ChevronRight"
                              className="size-4 flex-none text-mute transition group-hover:translate-x-0.5 group-hover:text-brand"
                            />
                          </a>
                        );
                      })}
                    </div>
                    <div className="mt-2 border-t border-line pt-2">
                      <a
                        href={
                          process.env.NEXT_PUBLIC_PORTAL_URL ||
                          (process.env.NODE_ENV === 'production'
                            ? '/portal'
                            : 'http://127.0.0.1:3001')
                        }
                        onClick={() => setExploreOpen(false)}
                        className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#f4f7ff]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="grid size-9 flex-none place-items-center rounded-xl bg-brand/10 text-brand">
                            <Icon name="ShieldCheck" className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-[0.92rem] font-bold text-ink group-hover:text-brand">
                              Admin / Staff Portal
                            </div>
                            <div className="truncate text-[0.77rem] text-mute">
                              Co-Founder &amp; team dashboard sign in
                            </div>
                          </div>
                        </div>
                        <Icon
                          name="ChevronRight"
                          className="size-4 flex-none text-mute transition group-hover:translate-x-0.5 group-hover:text-brand"
                        />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile-only Sign In / Sign Up inside drawer */}
            <div className="mt-2 flex flex-wrap gap-2 min-[1181px]:hidden">
              <Link
                href="/partner?mode=signin"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-brand/40 bg-white px-4 py-2 text-center text-[0.88rem] font-bold text-brand"
              >
                Sign In
              </Link>
              <Link
                href="/partner?mode=signup"
                onClick={() => setOpen(false)}
                className="btn btn-teal flex-1 justify-center py-2 text-[0.88rem]"
              >
                Sign Up
              </Link>
              <a
                href={
                  process.env.NEXT_PUBLIC_PORTAL_URL ||
                  (process.env.NODE_ENV === 'production'
                    ? '/portal'
                    : 'http://127.0.0.1:3001')
                }
                onClick={() => setOpen(false)}
                className="w-full rounded-xl border border-line bg-[#f8faff] px-4 py-2 text-center text-[0.85rem] font-bold text-ink"
              >
                Admin / Staff Portal
              </a>
            </div>
          </div>

          <div className="hidden items-center gap-2.5 min-[1181px]:flex">
            <Link
              href="/partner?mode=signin"
              className="rounded-xl border border-brand/40 bg-white px-4 py-2 text-[0.88rem] font-bold text-brand transition hover:border-brand hover:bg-[#f4f7ff]"
            >
              Sign In
            </Link>
            <Link
              href="/partner?mode=signup"
              className="btn btn-teal px-4 py-2 text-[0.88rem]"
            >
              Sign Up
            </Link>
          </div>

          <button
            type="button"
            className="burger"
            aria-label={open ? 'Close menu' : 'Menu'}
            aria-expanded={open}
            aria-controls="links"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'X' : 'Menu'} />
          </button>
        </nav>
      </header>
  );
}
