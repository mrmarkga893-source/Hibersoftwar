export type ButtonVariant = 'primary' | 'outline' | 'danger';

/** Tailwind classes for the three button styles used across the portal. */
export function buttonClass(
  variant: ButtonVariant = 'primary',
  options: { small?: boolean; extra?: string } = {},
): string {
  const base = options.small
    ? 'inline-flex items-center justify-center gap-[0.4rem] rounded-[10px] border px-[0.7rem] py-[0.35rem] text-[0.85rem] font-bold transition hover:-translate-y-px'
    : 'inline-flex items-center justify-center gap-[0.4rem] rounded-[10px] border px-[1.1rem] py-[0.55rem] font-bold transition hover:-translate-y-px';
  const tone: Record<ButtonVariant, string> = {
    primary: 'border-brand bg-brand text-white hover:bg-[#2449d8]',
    outline: 'border-brand bg-transparent text-brand hover:bg-tint',
    danger: 'border-danger bg-transparent text-danger hover:bg-danger-bg',
  };
  return [base, tone[variant], options.extra ?? ''].join(' ').trim();
}

export const cardClass = 'rounded-[14px] border border-line bg-white p-[1.2rem]';
export const inputClass =
  'w-full rounded-[10px] border border-line bg-white px-[0.8rem] py-[0.6rem]';

const TONE_BADGE: Record<string, string> = {
  b: 'bg-tint text-brand',
  w: 'bg-warn-bg text-warn-ink',
  o: 'bg-ok-bg text-ok-ink',
  x: 'bg-danger-bg text-danger-ink',
};

export function badgeClass(tone?: string): string {
  return `inline-block w-fit rounded-full px-[0.6rem] py-[0.15rem] text-[0.78rem] font-bold ${
    TONE_BADGE[tone ?? 'b'] ?? TONE_BADGE.b
  }`;
}

const TONE_BAR: Record<string, string> = {
  b: 'bg-brand',
  w: 'bg-warn',
  o: 'bg-ok',
  x: 'bg-danger',
};

export function barToneClass(tone: string): string {
  return TONE_BAR[tone] ?? TONE_BAR.b;
}

export function chipClass(active: boolean, extra = ''): string {
  const state = active
    ? 'border-brand bg-brand text-white'
    : 'border-line bg-white text-ink hover:border-brand';
  return `rounded-lg border px-[0.75rem] py-[0.3rem] text-[0.86rem] ${state} ${extra}`
    .replace(/\s+/g, ' ')
    .trim();
}

/** Shared classes for the pipeline table rows. */
export const rowGridClass =
  'grid w-full min-w-0 items-center gap-[0.8rem] border-b border-line px-4 py-[0.8rem] text-left [overflow-wrap:anywhere] max-[700px]:grid-cols-[2fr_1fr_1fr] min-[701px]:grid-cols-[2fr_1.5fr_1.5fr_1fr_0.8fr]';

export const rowHiddenClass = 'max-[700px]:hidden';
