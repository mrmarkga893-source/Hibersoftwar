'use client';

import { useEffect, useRef } from 'react';
import { useSiteContent } from '@/content/SiteContentContext';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
} from '@/content/site';
import { Icon } from '@/components/ui/Icon';
import { WebsiteChatbot } from '@/features/chat/WebsiteChatbot';

function phoneHref(display: string): string {
  const digits = display.replace(/[^\d+]/g, '');
  if (digits.startsWith('0')) return `tel:+251${digits.slice(1)}`;
  return `tel:${digits}`;
}

export function Chrome() {
  const { texts } = useSiteContent();
  const phoneDisplay = texts.contactPhone || CONTACT_PHONE_DISPLAY;
  const phoneLink = texts.contactPhone
    ? phoneHref(texts.contactPhone)
    : CONTACT_PHONE_HREF;

  const meterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      if (meterRef.current) {
        meterRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <>
      <div className="meter" ref={meterRef} aria-hidden="true" />

      <nav className="bar" aria-label="Quick contact">
        <a href={phoneLink} aria-label={`Call ${phoneDisplay}`}>
          <Icon name="Phone" />
          Call
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`}>
          <Icon name="Mail" />
          Email
        </a>
        <a href="#planner">
          <Icon name="Sparkles" />
          Plan
        </a>
      </nav>

      <WebsiteChatbot />

      <a className="top" href="#top" aria-label="Back to top">
        <Icon name="ArrowUp" />
      </a>
    </>
  );
}
