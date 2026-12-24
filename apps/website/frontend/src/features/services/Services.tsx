import { useSiteContent } from '@/content/SiteContentContext';
import { SERVICES } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function Services() {
  const { texts, services } = useSiteContent();

  const cards =
    services.length > 0
      ? services.map((service) => ({
          icon: 'Layers',
          title: service.title,
          text: service.description,
          ai: false,
        }))
      : SERVICES;

  return (
    <section id="services">
      <div className="wrap">
        <div className="head rv">
          <h2>
            {texts.servicesHeading ||
              'Everything your software needs, under one roof'}
          </h2>
          <p>
            {texts.servicesIntro ||
              'From the first sketch to daily operations, we handle the full lifecycle.'}
          </p>
        </div>

        <div className="svc">
          {cards.map((service) => (
            <article
              className={`card rv${service.ai ? ' ai' : ''}`}
              key={service.title}
            >
              {service.ai && <span className="ai-badge">AI</span>}
              <div className="ico">
                <Icon name={service.icon} />
              </div>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
