import { WHATS_NEW_DEFAULT } from '@/content/site';
import { useSiteContent } from '@/content/SiteContentContext';
import { Icon } from '@/components/ui/Icon';

export function WhatsNew() {
  const { whatsNew } = useSiteContent();
  const items = whatsNew.length > 0 ? whatsNew : WHATS_NEW_DEFAULT;

  return (
    <section id="whats-new">
      <div className="wrap">
        <div className="head rv">
          <span className="pill mb-3 inline-flex items-center gap-1.5">
            <Icon name="BellRing" className="size-3.5" />
            Announcements &amp; Releases
          </span>
          <h2>What&apos;s new at Hibret</h2>
          <p>
            Latest product launches, system updates, training cohorts and
            partnership news posted directly from our team.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="rv flex flex-col justify-between overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_10px_28px_rgba(18,24,42,0.04)] transition duration-200 hover:-translate-y-1 hover:border-brand/40"
            >
              <div>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-[175px] w-full border-b border-line object-cover"
                  />
                ) : null}

                <div className="p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#eef2ff] px-3 py-1 text-[0.75rem] font-bold text-brand">
                      {item.category}
                    </span>
                    <span className="text-[0.78rem] font-semibold text-mute">
                      {item.date}
                    </span>
                  </div>

                  <h3 className="mb-2 text-[1.15rem] font-extrabold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-[0.92rem] leading-relaxed text-mute">
                    {item.summary}
                  </p>
                </div>
              </div>

              {item.linkUrl ? (
                <div className="border-t border-line px-6 py-3.5">
                  <a
                    href={item.linkUrl}
                    target={
                      item.linkUrl.startsWith('http') ? '_blank' : undefined
                    }
                    rel={
                      item.linkUrl.startsWith('http') ? 'noreferrer' : undefined
                    }
                    className="inline-flex items-center gap-1.5 text-[0.88rem] font-bold text-brand hover:underline"
                  >
                    Learn more
                    <Icon name="ArrowUp" className="size-4 rotate-45" />
                  </a>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
