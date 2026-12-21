'use client';

import { useEffect, useState } from 'react';
import { portalApi } from '@/lib/api';
import type { PipelineKind, PortalState } from '@/lib/types';
import { Icon } from './Icon';

export function Drawer({
  state,
  target,
  busy,
  run,
  onClose,
}: {
  state: PortalState;
  target: { kind: PipelineKind; id: number } | null;
  busy: boolean;
  run: (
    fn: () => Promise<PortalState>,
    okMessage?: string,
  ) => Promise<void>;
  onClose: () => void;
}) {
  const [note, setNote] = useState('');

  useEffect(() => {
    setNote('');
  }, [target]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const pipeline = target ? state.data.pipelines[target.kind] : null;
  const entry = target
    ? pipeline?.entries.find((item) => item.id === target.id) ?? null
    : null;

  const addNote = async () => {
    if (!target) return;
    const text = note.trim();
    if (!text) return;
    await run(() => portalApi.addNote(target.kind, target.id, text), 'Note added');
    setNote('');
  };

  return (
    <div id="dr" className={entry ? 'on' : undefined} aria-label="Details">
      {target && pipeline && entry ? (
        <>
          <button
            type="button"
            className="x"
            onClick={onClose}
            aria-label="Close"
            autoFocus
          >
            <Icon name="x" />
          </button>
          <h2>{entry.name}</h2>
          <p className="m">
            {pipeline.title}, received {entry.date}
          </p>

          <dl>
            {Object.entries(entry.fields).map(([label, value]) => (
              <div key={label} style={{ display: 'contents' }}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <label htmlFor="s1">Status</label>
          <select
            id="s1"
            value={entry.status}
            disabled={busy}
            onChange={(event) => {
              const status = event.target.value;
              if (status === entry.status) return;
              void run(
                () => portalApi.updatePipeline(target.kind, target.id, { status }),
                'Saved',
              );
            }}
          >
            {pipeline.statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <label htmlFor="s2">Assigned to</label>
          <select
            id="s2"
            value={entry.owner}
            disabled={busy}
            onChange={(event) => {
              const owner = event.target.value;
              if (owner === entry.owner) return;
              void run(
                () => portalApi.updatePipeline(target.kind, target.id, { owner }),
                'Saved',
              );
            }}
          >
            <option value="">Unassigned</option>
            {state.data.team.map((member) => (
              <option key={member.id} value={member.name}>
                {member.name}
              </option>
            ))}
          </select>

          <label htmlFor="nt">Follow-up notes</label>
          {entry.notes.length ? (
            entry.notes.map((item, index) => (
              <div className="nt" key={`${item.at}-${index}`}>
                {item.text}
                <small>
                  {item.by}, {item.at}
                </small>
              </div>
            ))
          ) : (
            <p className="m">No notes yet.</p>
          )}
          <textarea
            id="nt"
            rows={3}
            placeholder="Called, emailed, next step..."
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="ft">
            <span />
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => void addNote()}
            >
              <Icon name="message-square-plus" />
              Add note
            </button>
          </div>

          {target.kind === 'req' && entry.status === 'Won' ? (
            entry.converted ? (
              <p className="m" style={{ marginTop: '1rem' }}>
                Customer and project created.
              </p>
            ) : (
              <button
                type="button"
                className="btn"
                style={{ marginTop: '1rem' }}
                disabled={busy}
                onClick={() =>
                  void run(
                    () => portalApi.convertRequest(target.id),
                    'Customer and project created',
                  )
                }
              >
                <Icon name="rocket" />
                Create customer and project
              </button>
            )
          ) : null}
        </>
      ) : null}
    </div>
  );
}
