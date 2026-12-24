'use client';

import Link from 'next/link';
import { useSiteContent } from '@/content/SiteContentContext';
import { PARTNER_ROWS, STRATEGIC_PARTNERS } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function Partners() {
  const { texts, partners, customers } = useSiteContent();
  const partnerCards = partners.length > 0 ? partners : STRATEGIC_PARTNERS;

  return (
    <section id="partners">
      <div className="wrap">
        <div className="head rv" style={{ marginBottom: '2.5rem' }}>
          <span className="pill mb-3 inline-flex items-center gap-1.5">
            <Icon name="Building2" className="size-3.5" />
            Partners &amp; Ecosystem
          </span>
          <h2>
            {texts.partnersHeading ||
              'Our partners & organisations we build with'}
          </h2>
          <p>
            {texts.partnersIntro ||
              'We collaborate with technology providers, payment gateways, cargo networks and growing businesses to deliver reliable, integrated software across Ethiopia.'}
          </p>

          <div className="mx-auto mt-6 max-w-[780px] rounded-[22px] border border-brand/20 bg-gradient-to-br from-[#eef2ff] via-white to-[#ecfdf5] p-6 shadow-[0_14px_34px_rgba(47,91,255,0.08)]">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/partner?mode=signup"
                className="btn btn-teal shadow-[0_10px_24px_rgba(47,91,255,0.28)]"
              >
                <Icon name="UserPlus" className="size-4" />
                {texts.partnersCta || 'Become a partner'}
              </Link>
              <Link
                href="/partner?mode=signin"
                className="inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-white px-5 py-3 text-[0.95rem] font-bold text-brand transition hover:border-brand hover:bg-[#f5f8ff]"
              >
                <Icon name="LogIn" className="size-4" />
                Partner Sign In &amp; Dashboard
              </Link>
            </div>

            <div className="mt-5 grid gap-3 text-left sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl bg-white/90 px-3.5 py-2.5 text-[0.84rem] font-semibold text-ink">
                <span className="grid size-6 flex-none place-items-center rounded-full bg-brand text-[0.75rem] font-extrabold text-white">
                  1
                </span>
                <span>Sign up or sign in to Partner Hub</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/90 px-3.5 py-2.5 text-[0.84rem] font-semibold text-ink">
                <span className="grid size-6 flex-none place-items-center rounded-full bg-[#078930] text-[0.75rem] font-extrabold text-white">
                  2
                </span>
                <span>Attach proposal PDFs, images &amp; ideas</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/90 px-3.5 py-2.5 text-[0.84rem] font-semibold text-ink">
                <span className="grid size-6 flex-none place-items-center rounded-full bg-[#7c3aed] text-[0.75rem] font-extrabold text-white">
                  3
                </span>
                <span>Track review &amp; build together</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {partnerCards.map((partner) => (
            <article
              key={partner.name}
              className="rv flex flex-col justify-between rounded-[18px] border border-line bg-white p-6 shadow-[0_8px_24px_rgba(18,24,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-brand/40"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="ico !mb-0">
                    <Icon name={partner.icon} />
                  </div>
                  <span className="rounded-full bg-[#eef2ff] px-2.5 py-1 text-[0.75rem] font-bold text-brand">
                    {partner.category}
                  </span>
                </div>
                <h3 className="mb-2 text-[1.08rem] font-extrabold text-ink">
                  {partner.name}
                </h3>
                <p className="mb-4 text-[0.9rem] leading-relaxed text-mute">
                  {partner.description}
                </p>
              </div>

              <ul className="grid gap-1.5 border-t border-line pt-3">
                {partner.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2 text-[0.83rem] font-semibold text-ink"
                  >
                    <span className="size-1.5 flex-none rounded-full bg-brand" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      {PARTNER_ROWS.map((row, rowIndex) => (
        <div
          className={`prow ${rowIndex === 0 ? 'l' : 'r'}`}
          id={rowIndex === 0 ? 'rowL' : 'rowR'}
          key={rowIndex}
        >
          {Array.from({ length: 4 }).flatMap((_, repeat) =>
            row.map((partner) => (
              <div className="pc-logo" key={`${repeat}-${partner.name}`}>
                <i>
                  <Icon name={partner.icon} />
                </i>
                <div>
                  <b>{partner.name}</b>
                  <span>{partner.desc}</span>
                </div>
              </div>
            )),
          )}
        </div>
      ))}

      {customers.length > 0 && (
        <div className="wrap">
          <p className="mt-8 text-center text-[0.92rem] font-bold text-mute">
            Customers and organisations shown on our website
          </p>
          <div className="customer-row">
            {customers.map((name) => (
              <span className="customer-chip" key={name}>
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
