import { HOPE_CARDS } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function Hope() {
  return (
    <section id="hope" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="head rv">
          <h2>Organisations we hope to serve</h2>
          <p>
            <b>These are not current clients or partners.</b> They show the
            kind of organisations our solutions are designed for.
          </p>
        </div>

        <div
          className="svc"
          style={{
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))',
          }}
        >
          {HOPE_CARDS.map((card) => (
            <article className="card rv" key={card.title}>
              <div className="ico">
                <Icon name={card.icon} />
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
