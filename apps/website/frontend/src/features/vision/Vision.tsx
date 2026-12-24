import {
  AUTOMATION_ROWS,
  VISION_PILLARS,
  VISION_TOP,
} from '@/content/site';
import { useSiteContent } from '@/content/SiteContentContext';
import { Icon } from '@/components/ui/Icon';

export function Vision() {
  const { texts } = useSiteContent();

  return (
    <section id="vision">
      <div className="wrap">
        <div className="head rv">
          <h2>{texts.visionHeading || 'Why we exist'}</h2>
          <p>
            {texts.visionIntro ||
              'Technology should reach everyone, and people should not lose their days to work a system can do.'}
          </p>
        </div>

        <div className="vm">
          {VISION_TOP.map((card) => (
            <article className={`card ${card.tone} rv`} key={card.title}>
              <div className="ico">
                <Icon name={card.icon} />
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>

        <div className="vm three">
          {VISION_PILLARS.map((card) => (
            <article className={`card ${card.tone} rv`} key={card.title}>
              <div className="ico">
                <Icon name={card.icon} />
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>

        <h3 className="auto-h">From manual to automated</h3>
        <ul className="auto">
          {AUTOMATION_ROWS.map((row) => (
            <li key={row.before}>
              <span>{row.before}</span>
              <i />
              <b>{row.after}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
