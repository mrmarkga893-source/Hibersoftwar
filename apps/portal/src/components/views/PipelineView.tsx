'use client';

import { TONE } from '@/lib/portal';
import type { PipelineKind, ViewProps } from '@/lib/types';
import type { PipelineFilter } from '../PortalApp';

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
      <h1>{pipeline.title}</h1>
      <p className="m">
        Open a row to change status, assign someone and add follow-up notes.
      </p>

      <div className="tb">
        <input
          placeholder="Search"
          aria-label="Search"
          value={filter.query}
          onChange={(event) => onFilter({ ...filter, query: event.target.value })}
        />
        <div className="chips">
          {['All', ...pipeline.statuses].map((status) => (
            <button
              key={status}
              type="button"
              className={`ch${filter.status === status ? ' on' : ''}`}
              onClick={() => onFilter({ ...filter, status })}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="card tl">
        <div className="row h">
          <span>Name</span>
          <span>{firstField}</span>
          <span>{secondField}</span>
          <span>Status</span>
          <span>Date</span>
        </div>
        {rows.length ? (
          rows.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="row"
              onClick={() => onOpen(entry.id)}
            >
              <span>
                <b>{entry.name}</b>
                <small>{entry.owner || 'Unassigned'}</small>
              </span>
              <span>{entry.fields[firstField]}</span>
              <span>{entry.fields[secondField]}</span>
              <span>
                <span className={`bd ${TONE[entry.status] ?? 'b'}`}>
                  {entry.status}
                </span>
              </span>
              <span>{entry.date}</span>
            </button>
          ))
        ) : (
          <p className="emp">
            No matches. Clear the search or pick another status.
          </p>
        )}
      </div>
    </>
  );
}
