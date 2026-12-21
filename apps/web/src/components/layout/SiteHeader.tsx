'use client';

import { useEffect, useState } from 'react';
import { NAV_LINKS } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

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
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header id="hdr" className="s">
      <nav className="wrap nav" aria-label="Main navigation">
        <a href="#top" className="logo" onClick={() => setOpen(false)}>
          <span className="mark">H</span>
          <span>
            Hibret
            <small>Software Solutions</small>
          </span>
        </a>

        <div id="links" className={`links${open ? ' open' : ''}`}>
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={active === link.href ? 'act' : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </div>

        <a href="#contact" className="btn btn-teal navbtn">
          Start a project
        </a>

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
