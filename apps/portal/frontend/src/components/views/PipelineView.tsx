'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import {
  badgeClass,
  buttonClass,
  cardClass,
  chipClass,
  rowGridClass,
  rowHiddenClass,
} from '@/lib/ui';
import { TONE } from '@/lib/portal';
import type { PipelineKind, ViewProps } from '@/lib/types';
import type { PipelineFilter } from '../PortalApp';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

function toneOf(status: string): string {
  return TONE[status] ?? 'b';
}

export function PipelineView({
  state,
  kind,
  filter,
  busy,
  run,
  onFilter,
  onOpen,
}: ViewProps & {
  kind: PipelineKind;
  filter: PipelineFilter;
  onFilter: (next: PipelineFilter) => void;
  onOpen: (id: number) => void;
}) {
  const pipeline = state.data.pipelines[kind];
  const jobs = state.data.jobs ?? [];

  const [showJobForm, setShowJobForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDept, setJobDept] = useState('Software development');
  const [jobType, setJobType] = useState('Full-time');
  const [jobLocation, setJobLocation] = useState('Addis Ababa');
  const [jobDesc, setJobDesc] = useState('');

  const addJob = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!jobTitle.trim() || !jobDesc.trim()) return;
    await run(
      () =>
        portalApi.addJob({
          title: jobTitle.trim(),
          department: jobDept,
          type: jobType,
          location: jobLocation.trim() || 'Addis Ababa',
          description: jobDesc.trim(),
        }),
      'Job posted to Website Careers',
    );
    setJobTitle('');
    setJobDesc('');
    setShowJobForm(false);
  };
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

      {kind === 'app' ? (
        <div className={`${cardClass} my-4`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[1.1rem] font-bold">
                Job Openings (Visible on Website Careers)
              </h2>
              <p className="text-mute">
                Jobs shown here appear on the public website&apos;s Careers
                section.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={badgeClass('b')}>
                {jobs.filter((j) => j.website).length} live on website
              </span>
              <button
                type="button"
                className={buttonClass('primary', { small: true })}
                onClick={() => setShowJobForm(true)}
              >
                <Icon name="plus" />
                Post Job Opening
              </button>
            </div>
          </div>

          <PortalModal
            open={showJobForm}
            title="Post Job Opening"
            subtitle="Published jobs appear immediately on the public website Careers section."
            onClose={() => setShowJobForm(false)}
          >
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={addJob}>
              <div>
                <label htmlFor="jt">Job title *</label>
                <input
                  id="jt"
                  required
                  placeholder="e.g. Backend NestJS Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="jd">Department / Area *</label>
                <select
                  id="jd"
                  value={jobDept}
                  onChange={(e) => setJobDept(e.target.value)}
                >
                  <option value="Software development">
                    Software development
                  </option>
                  <option value="Restaurant & hotel systems">
                    Restaurant &amp; hotel systems
                  </option>
                  <option value="ERP & customization">
                    ERP &amp; customization
                  </option>
                  <option value="Cargo & logistics">Cargo &amp; logistics</option>
                  <option value="E-commerce & websites">
                    E-commerce &amp; websites
                  </option>
                  <option value="Design">Design</option>
                  <option value="Training">Training</option>
                </select>
              </div>
              <div>
                <label htmlFor="jtype">Employment type *</label>
                <select
                  id="jtype"
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              <div>
                <label htmlFor="jloc">Location *</label>
                <input
                  id="jloc"
                  required
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="jdesc">Job description *</label>
                <textarea
                  id="jdesc"
                  required
                  rows={2}
                  placeholder="Key responsibilities and skills needed..."
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  className={buttonClass('outline')}
                  onClick={() => setShowJobForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={buttonClass('primary')}
                  disabled={busy}
                >
                  <Icon name="plus" />
                  Post Job to Website
                </button>
              </div>
            </form>
          </PortalModal>

          {jobs.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full border-collapse text-left text-[0.88rem]">
                <thead>
                  <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                    <th className="w-10 px-3 py-2.5 text-center">#</th>
                    <th className="px-4 py-2.5">Job Title</th>
                    <th className="px-4 py-2.5">Department</th>
                    <th className="px-4 py-2.5">Type &amp; Location</th>
                    <th className="px-4 py-2.5">Website</th>
                    <th className="px-4 py-2.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {jobs.map((job, idx) => (
                    <tr
                      key={job.id}
                      className="transition-colors hover:bg-[#f8faff]"
                    >
                      <td className="px-3 py-2.5 text-center font-bold text-mute">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-ink">
                        {job.title}
                      </td>
                      <td className="px-4 py-2.5 text-mute">
                        {job.department}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span className={badgeClass('b')}>{job.type}</span>
                        <span className="ml-2 text-[0.8rem] text-mute">
                          {job.location}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <button
                          type="button"
                          className={chipClass(job.website)}
                          disabled={busy}
                          onClick={() =>
                            void run(() => portalApi.toggleJob(job.id))
                          }
                        >
                          {job.website ? 'Shown on website' : 'Hidden'}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right">
                        <button
                          type="button"
                          className={buttonClass('danger', { small: true })}
                          disabled={busy}
                          onClick={() =>
                            void run(
                              () => portalApi.removeJob(job.id),
                              'Job removed',
                            )
                          }
                        >
                          <Icon name="trash-2" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}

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
