'use client';

import { useEffect, useRef, useState } from 'react';

const N = 240;

const STAGES = [
  {
    label: 'Problem',
    text: 'A tangled problem: scattered data, manual work, slow service.',
  },
  {
    label: 'Idea',
    text: 'We untangle it and design a clear, creative solution.',
  },
  {
    label: 'Solution',
    text: 'You get a working system your team can rely on.',
  },
];

type Point = [number, number];
type Particle = { x: number; y: number; p: number };

function sample(draw: (g: CanvasRenderingContext2D) => void): Point[] {
  const offscreen = document.createElement('canvas');
  offscreen.width = 400;
  offscreen.height = 400;

  const g = offscreen.getContext('2d');
  if (!g) return Array.from({ length: N }, () => [200, 200] as Point);

  g.lineWidth = 20;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  draw(g);

  const data = g.getImageData(0, 0, 400, 400).data;
  const points: Point[] = [];

  for (let y = 0; y < 400; y += 7) {
    for (let x = 0; x < 400; x += 7) {
      if (data[(y * 400 + x) * 4 + 3] > 128) points.push([x, y]);
    }
  }

  return Array.from(
    { length: N },
    (_, index) =>
      points[Math.floor((index * points.length) / N)] ?? ([200, 200] as Point),
  );
}

function line(g: CanvasRenderingContext2D, ...points: Point[]) {
  g.beginPath();
  points.forEach((point, index) => {
    if (index === 0) g.moveTo(point[0], point[1]);
    else g.lineTo(point[0], point[1]);
  });
  g.stroke();
}

function buildTargets(): [Point[], Point[], Point[]] {
  const bulb = sample((g) => {
    g.beginPath();
    g.arc(200, 160, 105, 0.7 * Math.PI, 2.3 * Math.PI);
    g.stroke();
    line(g, [138, 245], [160, 290], [240, 290], [262, 245]);
    line(g, [165, 325], [235, 325]);
    line(g, [180, 358], [220, 358]);
    line(g, [170, 150], [200, 190], [230, 150]);
    line(g, [200, 190], [200, 285]);
    [
      [200, 8, 200, 30],
      [55, 55, 75, 75],
      [345, 55, 325, 75],
      [25, 165, 55, 165],
      [345, 165, 375, 165],
    ].forEach((l) => line(g, [l[0], l[1]], [l[2], l[3]]));
  });

  const app = sample((g) => {
    g.strokeRect(40, 70, 320, 240);
    line(g, [40, 120], [360, 120]);
    [
      [90, 260, 90, 210],
      [140, 260, 140, 170],
      [190, 260, 190, 225],
    ].forEach((l) => line(g, [l[0], l[1]], [l[2], l[3]]));
    line(g, [235, 210], [265, 240], [325, 165]);
    line(g, [160, 350], [240, 350]);
    line(g, [200, 312], [200, 350]);
  });

  const mess: Point[] = Array.from({ length: N }, () => [
    25 + Math.random() * 350,
    25 + Math.random() * 350,
  ]);

  return [mess, bulb, app];
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);
  const autoRef = useRef(true);
  const visibleRef = useRef(true);
  const mouseRef = useRef<Point | null>(null);
  const drawRef = useRef<(() => void) | null>(null);
  const stillRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const still = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    stillRef.current = still;
    autoRef.current = !still;

    const targets = buildTargets();
    const particles: Particle[] = targets[0].map(([x, y]) => ({
      x,
      y,
      p: Math.random() * 6.3,
    }));

    let raf = 0;
    let interval = 0;
    let onScreen = true;

    const flag = (y: number) =>
      y < 140 ? '#078930' : y < 255 ? '#f2c200' : '#da121a';

    const frame = (time = 0) => {
      const width =
        canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1);
      if (!width) return;

      if (canvas.width !== Math.round(width)) {
        canvas.width = Math.round(width);
        canvas.height = Math.round(width);
      }

      const scale = canvas.width / 400;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 400, 400);

      const current = stageRef.current;

      particles.forEach((particle, index) => {
        const [a, b] = targets[current][index] ?? [200, 200];
        const jitter = still ? 0 : current ? 1.5 : 14;
        let tx = a + Math.sin(time / 700 + particle.p) * jitter;
        let ty = b + Math.cos(time / 900 + particle.p) * jitter;

        const mouse = mouseRef.current;
        if (mouse) {
          const dx = tx - mouse[0];
          const dy = ty - mouse[1];
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < 60) {
            tx += (dx / distance) * (60 - distance);
            ty += (dy / distance) * (60 - distance);
          }
        }

        const ease = still ? 1 : 0.04 + (index % 7) * 0.008;
        particle.x += (tx - particle.x) * ease;
        particle.y += (ty - particle.y) * ease;
      });

      const radius = current ? 17 : 42;
      ctx.lineWidth = 1.2;

      for (let i = 0; i < N; i += 1) {
        for (let j = i + 1; j < N; j += 1) {
          const distance = Math.hypot(
            particles[i].x - particles[j].x,
            particles[i].y - particles[j].y,
          );
          if (distance < radius) {
            ctx.globalAlpha = (1 - distance / radius) * 0.7;
            ctx.strokeStyle = flag((particles[i].y + particles[j].y) / 2);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      particles.forEach((particle, index) => {
        ctx.fillStyle = flag(particle.y);
        ctx.beginPath();
        ctx.arc(
          particle.x,
          particle.y,
          index % 9 ? 2.6 : 4.2,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
    };

    drawRef.current = () => frame(0);

    if (still) {
      frame(0);
    } else {
      const loop = (time: number) => {
        if (onScreen) frame(time);
        raf = window.requestAnimationFrame(loop);
      };
      raf = window.requestAnimationFrame(loop);

      interval = window.setInterval(() => {
        if (!autoRef.current || !visibleRef.current) return;
        const next = (stageRef.current + 1) % STAGES.length;
        stageRef.current = next;
        setStage(next);
      }, 3800);
    }

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          onScreen = entries[0]?.isIntersecting ?? true;
          visibleRef.current = onScreen;
        },
        { threshold: 0.01 },
      );
      observer.observe(canvas);
    }

    const onResize = () => {
      if (still) frame(0);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(interval);
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
      drawRef.current = null;
    };
  }, []);

  const choose = (index: number) => {
    autoRef.current = false;
    stageRef.current = index;
    setStage(index);
    if (stillRef.current) drawRef.current?.();
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseRef.current = [
      ((event.clientX - rect.left) * 400) / rect.width,
      ((event.clientY - rect.top) * 400) / rect.height,
    ];
  };

  return (
    <div className="solve">
      <canvas
        id="cv"
        ref={canvasRef}
        width={400}
        height={400}
        role="img"
        aria-label="Animation: a tangled problem becomes an idea, then a working system"
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          mouseRef.current = null;
        }}
      />

      <div className="stages" id="st">
        {STAGES.map((item, index) => (
          <button
            type="button"
            key={item.label}
            className={stage === index ? 'sel' : undefined}
            aria-pressed={stage === index}
            onClick={() => choose(index)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="info" id="info">
        {STAGES[stage].text}
      </p>
    </div>
  );
}
