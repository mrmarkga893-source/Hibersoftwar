import { PROCESS_STEPS } from '@/content/site';

export function Process() {
  return (
    <section>
      <div className="wrap">
        <div className="head rv">
          <h2>From idea to launch</h2>
        </div>

        <div className="steps">
          {PROCESS_STEPS.map((step) => (
            <div className="step rv" key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
