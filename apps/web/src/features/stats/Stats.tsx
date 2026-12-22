'use client';

import { useEffect, useRef, useState } from 'react';
import { STATS } from '@/content/site';

function CountUp({ value }: { value: string }) {
  const numeric = /^\d+$/.test(value);
  const end = numeric ? Number(value) : 0;
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!numeric) {
      setDisplay(value);
      return;
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      setDisplay(value);
      return;
    }

    setDisplay('0');
    let raf = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const start = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / 900));
        setDisplay(String(Math.round(end * progress)));
        if (progress < 1) raf = window.requestAnimationFrame(tick);
      };

      raf = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    if (ref.current) observer.observe(ref.current);

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [end, numeric, value]);

  return (
    <div className="num" ref={ref}>
      {display}
    </div>
  );
}

export function Stats() {
  return (
    <section id="stats-s" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="stats rv">
          <div className="sg">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <CountUp value={stat.value} />
                <div className="lbl">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
