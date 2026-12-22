'use client';

import { badgeClass, chipClass, rowGridClass, rowHiddenClass } from '@/lib/ui';
import { TONE } from '@/lib/portal';
import type { PipelineKind, ViewProps } from '@/lib/types';
import type { PipelineFilter } from '../PortalApp';

function toneOf(status: string): string {
  return TONE[status] ?? 'b';
}

export function PipelineView({
  state,
  kind,
  filter,
  onFilter,
  onOpen,
}: ViewProps & {
  kind: PipelineKind;
  filter: PipelineFilter;
  onFilter: (next: PipelineFilter) => void;
  onOpen: (id: number) => void;
}) {
  const pipeline = state.data.pipelines[kind];
  const [firstField, secondField] = pipeline.fields;
  const needle = filter.query.trim().toLowerCase();

  const rows = pipeline.entries.filter((entry) => {
    if (filter.status !== 'All' && entry.status !== filter.status) return false;
    if (!needle) return true;
    const haystack = `${entry.name} ${Object.values(entry.fields).join(' ')}`.toLowerCase();
    return haystack.includes(needle);
  });

  return (
    <>
      <h1 className="font-display text-[1.7rem] font-bold">{pipeline.title}</h1>
      <p className="text-mute">
        Open a row to change status, assign someone and add follow-up notes.
      </p>

      <div className="my-4 flex flex-wrap items-center gap-[0.8rem]">
        <input
          className="max-w-[260px]"
          placeholder="Search"
          aria-label="Search"
          value={filter.query}
          onChange={(event) => onFilter({ ...filter, query: event.target.value })}
        />
        <div className="flex flex-wrap gap-[0.4rem]">
          {['All', ...pipeline.statuses].map((status) => (
            <button
              key={status}
              type="button"
              className={chipClass(filter.status === status)}
              onClick={() => onFilter({ ...filter, status })}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className={`${rowGridClass} text-[0.82rem] font-bold text-mute`}>
          <span>Name</span>
          <span className={rowHiddenClass}>{firstField}</span>
          <span className={rowHiddenClass}>{secondField}</span>
          <span>Status</span>
          <span>Date</span>
        </div>
        {rows.length ? (
          rows.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`${rowGridClass} hover:bg-tint`}
              onClick={() => onOpen(entry.id)}
            >
              <span>
                <b>{entry.name}</b>
                <small>{entry.owner || 'Unassigned'}</small>
              </span>
              <span className={rowHiddenClass}>{entry.fields[firstField]}</span>
              <span className={rowHiddenClass}>{entry.fields[secondField]}</span>
              <span>
                <span className={badgeClass(toneOf(entry.status))}>
                  {entry.status}
                </span>
              </span>
              <span>{entry.date}</span>
            </button>
          ))
        ) : (
          <p className="p-[1.2rem] text-mute">
            No matches. Clear the search or pick another status.
          </p>
        )}
      </div>
    </>
  );
}
