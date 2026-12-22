'use client';

import { Fragment, useEffect, useState } from 'react';
import { portalApi } from '@/lib/api';
import type { PipelineKind, PortalState } from '@/lib/types';
import { buttonClass, inputClass } from '@/lib/ui';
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
    await run(
      () => portalApi.addNote(target.kind, target.id, text),
      'Note added',
    );
    setNote('');
  };

  return (
    <div
      id="dr"
      className={`fixed inset-y-0 right-0 z-20 w-[min(430px,100%)] overflow-auto border-l border-line bg-white px-[1.4rem] pb-[1.4rem] pt-[calc(1.4rem+env(safe-area-inset-top,0px))] shadow-[-10px_0_30px_#0e1a3033] transition-[transform,visibility] duration-200 ${
        entry ? 'visible translate-x-0' : 'invisible translate-x-full'
      }`}
      aria-label="Details"
    >
      {target && pipeline && entry ? (
        <>
          <button
            type="button"
            className="absolute right-4 top-[calc(1rem+env(safe-area-inset-top,0px))] text-[1.3rem]"
            onClick={onClose}
            aria-label="Close"
            autoFocus
          >
            <Icon name="x" />
          </button>
          <h2 className="pr-8 text-[1.4rem] font-bold">{entry.name}</h2>
          <p className="text-mute">
            {pipeline.title}, received {entry.date}
          </p>

          <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-[0.3rem]">
            {Object.entries(entry.fields).map(([label, value]) => (
              <Fragment key={label}>
                <dt className="text-mute">{label}</dt>
                <dd className="[overflow-wrap:anywhere]">{value}</dd>
              </Fragment>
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
                () =>
                  portalApi.updatePipeline(target.kind, target.id, { status }),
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
                () =>
                  portalApi.updatePipeline(target.kind, target.id, { owner }),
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
              <div
                className="my-2 border-l-[3px] border-brand px-[0.8rem] py-[0.3rem]"
                key={`${item.at}-${index}`}
              >
                {item.text}
                <small>
                  {item.by}, {item.at}
                </small>
              </div>
            ))
          ) : (
            <p className="text-mute">No notes yet.</p>
          )}
          <textarea
            id="nt"
            className={inputClass}
            rows={3}
            placeholder="Called, emailed, next step..."
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="mt-[0.6rem] flex items-center justify-between gap-2">
            <span />
            <button
              type="button"
              className={buttonClass('primary')}
              disabled={busy}
              onClick={() => void addNote()}
            >
              <Icon name="message-square-plus" />
              Add note
            </button>
          </div>

          {target.kind === 'req' && entry.status === 'Won' ? (
            entry.converted ? (
              <p className="mt-4 text-mute">Customer and project created.</p>
            ) : (
              <button
                type="button"
                className={buttonClass('primary', { extra: 'mt-4' })}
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
