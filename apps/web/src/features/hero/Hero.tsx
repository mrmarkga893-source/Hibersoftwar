import { HERO_STATS } from '@/content/site';
import { HeroCanvas } from './HeroCanvas';

export function Hero() {
  return (
    <div className="hero">
      <div className="wrap hero-grid">
        <div>
          <span className="chip">
            <span className="dot" />
            Accepting new projects
          </span>{' '}
          <a className="promo" href="#academy">
            Explore our training courses
          </a>

          <h1>
            We build the software that{' '}
            <span className="grad">runs your business.</span>
          </h1>

          <p>
            Hibret Software Solutions builds digital menus with QR ordering,
            restaurant and hotel systems, full ERP, cargo and logistics
            platforms, e-commerce, chat apps and more. We then train your team
            to run them.
          </p>

          <div className="cta">
            <a href="#finder" className="btn btn-teal">
              View our work
            </a>
            <a href="#planner" className="btn btn-line">
              Plan my project
            </a>
          </div>

          <div className="hero-stats">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <b>{stat.value}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <HeroCanvas />
      </div>
    </div>
  );
}
