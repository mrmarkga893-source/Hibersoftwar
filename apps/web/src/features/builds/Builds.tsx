'use client';

import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';
import { BUILDS, type Build } from '@/content/site';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { buildArt, ISO_BASE } from './isometric';

function BuildCard({ build }: { build: Build }) {
  const isMobile = useMediaQuery('(max-width: 700px)');
  const [selected, setSelected] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAuto(false);
    }
  }, []);

  useEffect(() => {
    if (!auto) return;
    const interval = window.setInterval(() => {
      setSelected((previous) => (previous + 1) % build.layers.length);
    }, 2500);
    return () => window.clearInterval(interval);
  }, [auto, build.layers.length]);

  const { art, at } = useMemo(() => buildArt(build), [build]);
  const viewBox = isMobile ? '20 0 400 290' : '10 0 650 290';

  const pick = (index: number) => {
    setAuto(false);
    setSelected(index);
  };

  return (
    <article
      className="iso rv"
      style={{ '--c': build.color } as CSSProperties}
    >
      <header>
        <h3>{build.name}</h3>
        <span>{build.tag}</span>
      </header>

      <svg
        role="img"
        aria-label={`${build.name} system layers`}
        viewBox={viewBox}
      >
        <g className="b" dangerouslySetInnerHTML={{ __html: ISO_BASE }} />

        {art.map((shape, index) => (
          <g
            key={index}
            className={`b${selected === index ? ' sel' : ''}`}
            data-i={index}
            onClick={() => pick(index)}
            onPointerOver={() => pick(index)}
            dangerouslySetInnerHTML={{ __html: shape }}
          />
        ))}

        <g className="lead">
          {build.layers.map((layer, index) => (
            <Fragment key={layer.label}>
              <path
                d={`M${at[index][0]} ${at[index][1]}L470 ${70 + index * 48}`}
                fill="none"
                stroke="#5b6785"
                strokeDasharray="3 4"
              />
              <circle
                cx={at[index][0]}
                cy={at[index][1]}
                r={3}
                fill={build.color}
              />
              <text
                data-i={index}
                tabIndex={0}
                x={478}
                y={74 + index * 48}
                className={selected === index ? 'sel' : undefined}
                onClick={() => pick(index)}
                onFocus={() => pick(index)}
                onPointerOver={() => pick(index)}
              >
                {layer.label}
              </text>
            </Fragment>
          ))}
        </g>
      </svg>

      <div className="keys">
        {build.layers.map((layer, index) => (
          <button
            type="button"
            key={layer.label}
            data-i={index}
            className={selected === index ? 'sel' : undefined}
            aria-pressed={selected === index}
            onClick={() => pick(index)}
          >
            {layer.label}
          </button>
        ))}
      </div>

      <p aria-live="off">{build.layers[selected].desc}</p>
    </article>
  );
}

export function Builds() {
  return (
    <section id="builds">
      <div className="wrap">
        <div className="head rv">
          <h2>Featured builds</h2>
          <p>Look inside each system. Tap a layer to see what it does.</p>
        </div>
        <div className="builds" id="bl">
          {BUILDS.map((build) => (
            <BuildCard key={build.name} build={build} />
          ))}
        </div>
      </div>
    </section>
  );
}
