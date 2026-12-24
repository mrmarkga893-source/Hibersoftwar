'use client';

import { useState } from 'react';
import { etb } from '@/lib/portal';
import { cardClass } from '@/lib/ui';
import type { ViewKey } from '@/lib/types';

export interface PieSlice {
  label: string;
  value: number;
  amountLabel: string;
  color: string;
  count: number;
}

export interface BarColumn {
  label: string;
  value: number;
  color: string;
  area: ViewKey;
  subtitle: string;
}

export function DashboardCharts({
  pieSlices,
  pieTitle,
  pieSubtitle,
  barColumns,
  barTitle,
  barSubtitle,
  onNavigate,
}: {
  pieSlices: PieSlice[];
  pieTitle: string;
  pieSubtitle: string;
  barColumns: BarColumn[];
  barTitle: string;
  barSubtitle: string;
  onNavigate: (area: ViewKey) => void;
}) {
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  const [activeBar, setActiveBar] = useState<number | null>(null);

  const totalPie = pieSlices.reduce((sum, item) => sum + item.value, 0);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  let accumulated = 0;
  const arcs = pieSlices.map((slice) => {
    const ratio = totalPie > 0 ? slice.value / totalPie : 0;
    const dashLength = ratio * circumference;
    const dashOffset = -accumulated * circumference;
    accumulated += ratio;
    return {
      ...slice,
      ratio,
      dashLength,
      dashOffset,
    };
  });

  const focusedSlice =
    activeSlice !== null ? arcs[activeSlice] : (arcs[0] ?? null);

  const maxBar = Math.max(1, ...barColumns.map((col) => col.value));

  return (
    <div className="my-4 grid gap-4 lg:grid-cols-2">
      {/* Attractive Donut / Pie Chart */}
      <div className={cardClass}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[1.08rem] font-bold text-ink">
              {pieTitle}
            </h3>
            <p className="text-[0.84rem] text-mute">{pieSubtitle}</p>
          </div>
          <span className="rounded-full bg-tint px-2.5 py-1 text-[0.75rem] font-bold text-brand">
            Live Data
          </span>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex-none">
            <svg
              width="164"
              height="164"
              viewBox="0 0 164 164"
              className="-rotate-90"
              role="img"
              aria-label={pieTitle}
            >
              <circle
                cx="82"
                cy="82"
                r={radius}
                fill="none"
                stroke="#e8edf5"
                strokeWidth="20"
              />
              {arcs.map((arc, index) => {
                if (arc.value <= 0) return null;
                const isSelected = activeSlice === index;
                return (
                  <circle
                    key={arc.label}
                    cx="82"
                    cy="82"
                    r={radius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={isSelected ? 24 : 20}
                    strokeDasharray={`${arc.dashLength} ${circumference}`}
                    strokeDashoffset={arc.dashOffset}
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setActiveSlice(index)}
                    onMouseLeave={() => setActiveSlice(null)}
                    onClick={() => setActiveSlice(isSelected ? null : index)}
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[0.72rem] font-bold uppercase tracking-wider text-mute">
                {activeSlice !== null && focusedSlice
                  ? focusedSlice.label
                  : 'Total'}
              </span>
              <span className="font-display text-[1.05rem] font-extrabold text-ink">
                {activeSlice !== null && focusedSlice
                  ? `${Math.round(focusedSlice.ratio * 100)}%`
                  : etb(totalPie)}
              </span>
            </div>
          </div>

          <div className="grid w-full flex-1 gap-2.5">
            {arcs.map((arc, index) => (
              <button
                key={arc.label}
                type="button"
                onMouseEnter={() => setActiveSlice(index)}
                onMouseLeave={() => setActiveSlice(null)}
                onClick={() =>
                  setActiveSlice(activeSlice === index ? null : index)
                }
                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition ${
                  activeSlice === index
                    ? 'border-brand bg-tint/60'
                    : 'border-line bg-page/60 hover:border-brand/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="size-3 flex-none rounded-full"
                    style={{ backgroundColor: arc.color }}
                  />
                  <div>
                    <div className="text-[0.86rem] font-bold text-ink">
                      {arc.label}
                    </div>
                    <div className="text-[0.75rem] text-mute">
                      {arc.count} {arc.count === 1 ? 'item' : 'items'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[0.86rem] font-extrabold text-ink">
                    {arc.amountLabel}
                  </div>
                  <div className="text-[0.74rem] font-semibold text-mute">
                    {totalPie > 0 ? Math.round(arc.ratio * 100) : 0}%
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Attractive Vertical Bar Graph */}
      <div className={cardClass}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[1.08rem] font-bold text-ink">
              {barTitle}
            </h3>
            <p className="text-[0.84rem] text-mute">{barSubtitle}</p>
          </div>
          <span className="rounded-full bg-[#ecfdf5] px-2.5 py-1 text-[0.75rem] font-bold text-[#078930]">
            Click bar to open
          </span>
        </div>

        <div className="relative flex h-[210px] items-end justify-between gap-3 rounded-2xl border border-line bg-gradient-to-b from-[#f8faff] to-white px-4 pb-3 pt-6">
          {/* Horizontal guide lines */}
          <div className="pointer-events-none absolute inset-x-4 bottom-10 top-6 flex flex-col justify-between">
            <div className="border-t border-dashed border-line/80" />
            <div className="border-t border-dashed border-line/80" />
            <div className="border-t border-dashed border-line/80" />
          </div>

          {barColumns.map((col, index) => {
            const pct = Math.max(10, Math.round((col.value / maxBar) * 100));
            const isHovered = activeBar === index;
            return (
              <button
                key={col.label}
                type="button"
                onClick={() => onNavigate(col.area)}
                onMouseEnter={() => setActiveBar(index)}
                onMouseLeave={() => setActiveBar(null)}
                className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                title={`${col.label}: ${col.value} (${col.subtitle})`}
              >
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[0.76rem] font-extrabold transition ${
                    isHovered
                      ? 'bg-ink text-white'
                      : 'text-ink'
                  }`}
                >
                  {col.value}
                </span>

                <div className="flex h-[120px] w-full max-w-[44px] items-end justify-center">
                  <div
                    className="w-full rounded-t-[10px] transition-all duration-300 group-hover:brightness-110"
                    style={{
                      height: `${pct}%`,
                      background: `linear-gradient(180deg, ${col.color} 0%, ${col.color}cc 100%)`,
                      boxShadow: isHovered
                        ? `0 8px 18px ${col.color}44`
                        : 'none',
                    }}
                  />
                </div>

                <span className="max-w-full truncate text-[0.75rem] font-bold text-mute group-hover:text-brand">
                  {col.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
