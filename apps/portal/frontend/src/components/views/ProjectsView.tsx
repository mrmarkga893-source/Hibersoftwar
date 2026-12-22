'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { addDaysIso, etb, plural, STAGES, TONE } from '@/lib/portal';
import { badgeClass, buttonClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { Icon } from '../Icon';

const formClass =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4 rounded-[14px] border border-line bg-white p-[1.2rem]';

export function ProjectsView({ state, today, busy, run }: ViewProps) {
  const { customers, team, projects } = state.data;
  const firstCustomer = customers[0]?.name ?? '';
  const firstOwner = team[0]?.name ?? '';

  const [name, setName] = useState('');
  const [customer, setCustomer] = useState(firstCustomer);
  const [owner, setOwner] = useState(firstOwner);
  const [due, setDue] = useState(addDaysIso(30));
  const [budget, setBudget] = useState('');

  const inProgress = projects.filter(
    (project) => project.stage !== 'Delivered',
  ).length;

  const addProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    const chosenCustomer = customer || firstCustomer;
    if (!chosenCustomer) return;
    await run(
      () =>
        portalApi.addProject({
          name: name.trim(),
          customer: chosenCustomer,
          owner,
          due,
          budget: Number(budget) || 0,
        }),
      'Project added',
    );
    setName('');
    setBudget('');
  };

  return (
    <>
      <h1 className="font-display text-[1.7rem] font-bold">Projects</h1>
      <p className="text-mute">
        {plural(inProgress, 'project')} in progress. Move each one forward as
        the work moves.
      </p>

      <form className={formClass} onSubmit={(event) => void addProject(event)}>
        <div>
          <label htmlFor="pn" className="block">
            Project name
          </label>
          <input
            id="pn"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pu" className="block">
            Customer
          </label>
          <select
            id="pu"
            value={customer}
            onChange={(event) => setCustomer(event.target.value)}
          >
            {customers.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="po" className="block">
            Owner
          </label>
          <select
            id="po"
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
          >
            <option value="">Unassigned</option>
            {team.map((member) => (
              <option key={member.id} value={member.name}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pd" className="block">
            Due date
          </label>
          <input
            id="pd"
            type="date"
            required
            value={due}
            onChange={(event) => setDue(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pb" className="block">
            Budget (ETB)
          </label>
          <input
            id="pb"
            type="number"
            min="0"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className={buttonClass('primary', { extra: 'mt-[0.7rem]' })}
          disabled={busy}
        >
          <Icon name="plus" />
          Add project
        </button>
      </form>

      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] items-start gap-[0.8rem]">
        {STAGES.map((stage) => {
          const column = projects.filter((project) => project.stage === stage);
          return (
            <div className="rounded-[14px] bg-tint p-[0.7rem]" key={stage}>
              <h3 className="m-0 flex items-center justify-between text-[0.95rem]">
                {stage}
                <span className={badgeClass(TONE[stage] ?? 'b')}>
                  {column.length}
                </span>
              </h3>
              {column.map((project) => {
                const index = STAGES.indexOf(project.stage);
                const late =
                  project.stage !== 'Delivered' && project.due < today;
                return (
                  <div
                    className="mt-[0.6rem] rounded-xl border border-line bg-white p-[0.8rem] [overflow-wrap:anywhere]"
                    key={project.id}
                  >
                    <b>{project.name}</b>
                    <small className="my-[0.2rem]">
                      {project.customer}, {project.owner || 'Unassigned'}
                    </small>
                    <small
                      className={`my-[0.2rem] ${
                        late ? 'font-bold text-danger' : ''
                      }`}
                    >
                      {late ? 'Past due: ' : 'Due '}
                      {project.due}
                      {project.budget ? `, ${etb(project.budget)}` : ''}
                    </small>
                    <div
                      className="my-2 h-2 overflow-hidden rounded-[9px] bg-line"
                      role="progressbar"
                      aria-valuenow={project.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progress"
                    >
                      <i
                        className="block h-full bg-brand"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <div className="mt-[0.6rem] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        className={buttonClass('outline', { small: true })}
                        aria-label="Move back"
                        disabled={busy || index <= 0}
                        onClick={() =>
                          void run(
                            () => portalApi.moveProject(project.id, -1),
                            'Moved',
                          )
                        }
                      >
                        <Icon name="arrow-left" />
                      </button>
                      <small>{project.progress}%</small>
                      <button
                        type="button"
                        className={buttonClass('outline', { small: true })}
                        aria-label="Move forward"
                        disabled={busy || index >= STAGES.length - 1}
                        onClick={() =>
                          void run(
                            () => portalApi.moveProject(project.id, 1),
                            'Moved',
                          )
                        }
                      >
                        <Icon name="arrow-right" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}
