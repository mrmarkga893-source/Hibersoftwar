import type { Build } from '@/content/site';

type Vec2 = [number, number];
type Vec3 = [number, number, number];

/** Project a 3D point onto the isometric canvas. */
const P = (x: number, y: number, z = 0): Vec2 => [
  220 + (x - y) * 0.866,
  150 + (x + y) * 0.5 - z,
];

const pg = (points: Vec3[]) =>
  `<polygon points="${points
    .map((point) => P(...point).join(' '))
    .join(' ')}"/>`;

/** Draw the visible back, side, and top faces of a box. */
const box = (
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  z = 0,
) =>
  pg([
    [x, y + d, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]) +
  pg([
    [x + w, y, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x + w, y, z + h],
  ]) +
  pg([
    [x, y, z + h],
    [x + w, y, z + h],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]);

/** Draw a cylinder with a top ellipse and one seam line. */
const cyl = (x: number, y: number, h: number) => {
  const [a, b] = P(x, y);

  return `<path d="M${a - 34} ${b - h}v${h}a34 16 0 0 0 68 0v${-h}"/><ellipse cx="${a}" cy="${b - h}" rx="34" ry="16"/><path style="fill:none" d="M${a - 34} ${b - h / 2}a34 16 0 0 0 68 0"/>`;
};

/** The shared platform under every featured build. */
export const ISO_BASE =
  box(-110, -110, 220, 220, 10, -10) +
  box(-80, -80, 45, 45, 35) +
  box(20, -95, 40, 40, 55);

/** Generate the four selectable layers and their SVG anchor points. */
export function buildArt(build: Build) {
  const art = [
    box(-62, 15, 7, 65, 80),
    box(-25, -40, 52, 52, build.thickness),
    cyl(-5, 68, 48),
    box(48, -5, 24, 24, 10) +
      box(52, 30, 24, 24, 10) +
      box(20, 42, 24, 24, 10),
  ];

  const at: Vec2[] = [
    P(-55, 48, 55),
    P(27, -14, build.thickness * 0.6),
    P(-5, 68, 48),
    P(64, 42, 10),
  ];

  return { art, at };
}
