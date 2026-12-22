import { useSiteContent } from '@/content/SiteContentContext';
import { PARTNER_ROWS } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function Partners() {
  const { customers } = useSiteContent();

  return (
    <section id="partners" style={{ paddingTop: '1rem' }}>
      <div className="wrap">
        <div className="head rv" style={{ marginBottom: '2.2rem' }}>
          <h2>Built for Ethiopian organisations</h2>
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
