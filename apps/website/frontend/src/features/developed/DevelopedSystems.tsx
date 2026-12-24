'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { DEVELOPED_SOLUTIONS } from '@/content/site';
import { useSiteContent } from '@/content/SiteContentContext';
import { Icon } from '@/components/ui/Icon';

const FILTER_TABS = [
  'All',
  'Inventory',
  'Cargo & Logistics',
  'E-commerce',
  'Web Development',
];

export function DevelopedSystems() {
  const { texts, developed } = useSiteContent();
  const items = developed.length > 0 ? developed : DEVELOPED_SOLUTIONS;
  const [filter, setFilter] = useState('All');

  const visibleItems = useMemo(() => {
    if (filter === 'All') return items;
    const f = filter.toLowerCase();
    return items.filter((item) =>
      `${item.title} ${item.badge} ${item.subtitle} ${item.categoryFilter}`
        .toLowerCase()
        .includes(f === 'inventory' ? 'inventory' : f === 'e-commerce' ? 'ecom' : f),
    );
  }, [items, filter]);

  return (
    <section id="developed">
      <div className="wrap">
        <div className="head rv">
          <span className="pill mb-3 inline-flex items-center gap-1.5">
            <Icon name="Sparkles" className="size-3.5" />
            Core Solutions We Built
          </span>
          <h2>{texts.developedHeading || 'What we have developed'}</h2>
          <p>
            {texts.developedIntro ||
              'Production-ready software built for real operations — from multi-variant inventory systems and cargo tracking to e-commerce applications and custom web development.'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full border px-4 py-1.5 text-[0.86rem] font-bold transition ${
                    active
                      ? 'border-brand bg-brand text-white shadow-xs'
                      : 'border-line bg-white text-ink hover:border-brand/50 hover:text-brand'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="dev-card rv flex flex-col justify-between rounded-[20px] border border-line bg-white p-7 shadow-[0_10px_30px_rgba(18,24,42,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(47,91,255,0.1)]"
              style={{ '--dev-accent': item.accent } as CSSProperties}
            >
              <div>
                {item.image ? (
                  <div className="mb-5 overflow-hidden rounded-[14px] border border-line bg-[#f8faff]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-[190px] w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="mb-4 flex items-start justify-between gap-4">
                  <div
                    className="grid size-12 flex-none place-items-center rounded-[14px] text-white"
                    style={{ backgroundColor: item.accent }}
                  >
                    <Icon name={item.icon} className="size-6" />
                  </div>
                  <span
                    className="rounded-full px-3 py-1 text-[0.76rem] font-bold tracking-wide"
                    style={{
                      backgroundColor: `${item.accent}15`,
                      color: item.accent,
                    }}
                  >
                    {item.badge}
                  </span>
                </div>

                <h3 className="mb-2 text-[1.32rem] font-extrabold text-ink">
                  {item.title}
                </h3>
                <p className="mb-5 text-[0.95rem] leading-relaxed text-mute">
                  {item.subtitle}
                </p>

                <ul className="mb-5 grid gap-2.5">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-[0.9rem] text-ink"
                    >
                      <span
                        className="mt-1.5 size-2 flex-none rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-line pt-4">
                {item.stack.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-line bg-[#f8faff] px-2.5 py-1 text-[0.78rem] font-semibold text-mute"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {item.demoUrl ? (
                    <a
                      href={item.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[0.88rem] font-bold text-white transition hover:opacity-90"
                      style={{ backgroundColor: item.accent }}
                    >
                      Open Live System
                      <Icon name="ArrowUp" className="size-4 rotate-45" />
                    </a>
                  ) : (
                    <a
                      href="#finder"
                      className="inline-flex items-center gap-1.5 text-[0.9rem] font-bold transition hover:underline"
                      style={{ color: item.accent }}
                    >
                      Explore in projects
                      <Icon name="ArrowUp" className="size-4 rotate-45" />
                    </a>
                  )}
                  <a
                    href="#contact"
                    className="rounded-xl border border-line px-3.5 py-1.5 text-[0.84rem] font-bold text-ink transition hover:border-brand hover:text-brand"
                  >
                    Request a demo
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
