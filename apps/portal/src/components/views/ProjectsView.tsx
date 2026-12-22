'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { addDaysIso, etb, plural, STAGES, TONE } from '@/lib/portal';
import type { ViewProps } from '@/lib/types';
import { Icon } from '../Icon';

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
      <h1>Projects</h1>
      <p className="m">
        {plural(inProgress, 'project')} in progress. Move each one forward as
        the work moves.
      </p>

      <form className="card gf" onSubmit={(event) => void addProject(event)}>
        <div>
          <label htmlFor="pn">Project name</label>
          <input
            id="pn"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pu">Customer</label>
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
          <label htmlFor="po">Owner</label>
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
          <label htmlFor="pd">Due date</label>
          <input
            id="pd"
            type="date"
            required
            value={due}
            onChange={(event) => setDue(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pb">Budget (ETB)</label>
          <input
            id="pb"
            type="number"
            min="0"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
          />
        </div>
        <button type="submit" className="btn" disabled={busy}>
          <Icon name="plus" />
          Add project
        </button>
      </form>

      <div className="bd4">
        {STAGES.map((stage) => {
          const column = projects.filter((project) => project.stage === stage);
          return (
            <div className="col" key={stage}>
              <h3>
                {stage}
                <span className={`bd ${TONE[stage] ?? 'b'}`}>
                  {column.length}
                </span>
              </h3>
              {column.map((project) => {
                const index = STAGES.indexOf(project.stage);
                const late =
                  project.stage !== 'Delivered' && project.due < today;
                return (
                  <div className="pc" key={project.id}>
                    <b>{project.name}</b>
                    <small>
                      {project.customer}, {project.owner || 'Unassigned'}
                    </small>
                    <small className={late ? 'late' : undefined}>
                      {late ? 'Past due: ' : 'Due '}
                      {project.due}
                      {project.budget ? `, ${etb(project.budget)}` : ''}
                    </small>
                    <div
                      className="pg"
                      role="progressbar"
                      aria-valuenow={project.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progress"
                    >
                      <i style={{ width: `${project.progress}%` }} />
                    </div>
                    <div className="ft">
                      <button
                        type="button"
                        className="btn o"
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
                        className="btn o"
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
