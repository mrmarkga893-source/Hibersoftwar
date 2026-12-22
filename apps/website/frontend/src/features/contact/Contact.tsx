'use client';

import { useState } from 'react';
import { useSiteContent } from '@/content/SiteContentContext';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  SOCIAL_LINKS,
} from '@/content/site';
import { Icon } from '@/components/ui/Icon';

function phoneHref(display: string): string {
  const digits = display.replace(/[^\d+]/g, '');
  if (digits.startsWith('0')) return `tel:+251${digits.slice(1)}`;
  return `tel:${digits}`;
}

export function Contact() {
  const { texts } = useSiteContent();
  const phoneDisplay = texts.contactPhone || CONTACT_PHONE_DISPLAY;
  const phoneLink = texts.contactPhone
    ? phoneHref(texts.contactPhone)
    : CONTACT_PHONE_HREF;

  const [copied, setCopied] = useState('Paste it anywhere');
  const [socialLabels, setSocialLabels] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(SOCIAL_LINKS.map((link) => [link.name, link.name])),
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied('Copied');
    } catch {
      setCopied('Copy it from the card beside this');
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <h2>Let’s build what’s next</h2>
        <p>Tell us about your product, your systems and your launch date.</p>

        <div className="ways">
          <a href={phoneLink}>
            <Icon name="Phone" />
            <b>Call us</b>
            <span>{phoneDisplay}</span>
          </a>

          <a href={`mailto:${CONTACT_EMAIL}`}>
            <Icon name="Mail" />
            <b>Email us</b>
            <span>{CONTACT_EMAIL}</span>
          </a>

          <button type="button" id="copy" onClick={copyEmail}>
            <Icon name="Copy" />
            <b>Copy email</b>
            <span id="copied" aria-live="polite">
              {copied}
            </span>
          </button>
        </div>

        <div className="social">
          {SOCIAL_LINKS.map((link) =>
            link.url ? (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name={link.icon} />
                {link.name}
              </a>
            ) : (
              <button
                type="button"
                key={link.name}
                onClick={() =>
                  setSocialLabels((previous) => ({
                    ...previous,
                    [link.name]: `${link.name} link coming soon`,
                  }))
                }
              >
                <Icon name={link.icon} />
                {socialLabels[link.name]}
              </button>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
