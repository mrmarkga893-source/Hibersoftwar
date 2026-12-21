import { SERVICES } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function Services() {
  return (
    <section id="services">
      <div className="wrap">
        <div className="head rv">
          <h2>Everything your software needs, under one roof</h2>
          <p>
            From the first sketch to daily operations, we handle the full
            lifecycle.
          </p>
        </div>

        <div className="svc">
          {SERVICES.map((service) => (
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
