'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { DEFAULT_JOBS, JOIN_TABS } from '@/content/site';
import { useSiteContent } from '@/content/SiteContentContext';
import { saveMessage } from '@/lib/api';
import {
  buildMailto,
  buildMessageBody,
  buildMessagePayload,
  type MessagePayload,
} from './join-utils';

export interface JoinPreset {
  tab: number;
  programme?: string;
  nonce: number;
}

interface DoneState {
  body: string;
  mailto: string;
  kind: MessagePayload['kind'];
  saved: boolean;
  error?: string;
}

export function Join({ preset }: { preset: JoinPreset | null }) {
  const { jobs } = useSiteContent();
  const openJobs = jobs.length > 0 ? jobs : DEFAULT_JOBS;

  const [tabIndex, setTabIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [done, setDone] = useState<DoneState | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const tab = JOIN_TABS[tabIndex];

  const applyForJob = (jobTitle: string) => {
    setTabIndex(1);
    setValues({ interest: jobTitle });
    setDone(null);
    setCopied(false);
    document.getElementById('hub')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const reset = (index: number, nextValues: Record<string, string> = {}) => {
    setTabIndex(index);
    setValues(nextValues);
    setCustomValues({});
    setDone(null);
    setCopied(false);
  };

  useEffect(() => {
    if (!preset) return;

    setTabIndex(preset.tab);
    setValues(preset.programme ? { programme: preset.programme } : {});
    setDone(null);
    setCopied(false);

    const timer = window.setTimeout(() => {
      document.getElementById('join')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 50);

    return () => window.clearTimeout(timer);
  }, [preset]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const resolvedValues: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      resolvedValues[k] = v === '__custom__' ? (customValues[k] ?? '').trim() : v;
    }

    const body = buildMessageBody(tab.fields, resolvedValues);
    const mailto = buildMailto(tab.label, body);
    const payload = buildMessagePayload(tab, resolvedValues);

    setSaving(true);
    setDone(null);

    try {
      await saveMessage(payload);
      setDone({ body, mailto, kind: tab.id, saved: true });
    } catch (error) {
      setDone({
        body,
        mailto,
        kind: tab.id,
        saved: false,
        error: error instanceof Error ? error.message : 'Could not save online.',
      });
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    if (!done) return;
    try {
      await navigator.clipboard.writeText(done.body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="join">
      <div className="wrap">
        <div className="head rv">
          <h2>Talk, work or learn with us</h2>
          <p>
            Browse open positions, apply to join the team, send us a message, or
            sign up for basic technology lessons.
          </p>
        </div>

        {/* Open Job Positions from Staff Portal */}
        {openJobs.length > 0 ? (
          <div className="mb-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[1.15rem] font-extrabold text-ink">
                Open Job Positions ({openJobs.length})
              </h3>
              <span className="rounded-full bg-[#eef2ff] px-3 py-1 text-[0.76rem] font-bold text-brand">
                Hiring Now
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {openJobs.map((job) => (
                <article
                  key={job.id}
                  className="flex flex-col justify-between rounded-[18px] border border-line bg-white p-6 shadow-[0_8px_24px_rgba(18,24,42,0.04)] transition hover:-translate-y-0.5 hover:border-brand/40"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-[0.75rem] font-bold text-brand">
                        {job.type}
                      </span>
                      <span className="text-[0.8rem] font-semibold text-mute">
                        {job.location}
                      </span>
                    </div>
                    <h4 className="text-[1.1rem] font-extrabold text-ink">
                      {job.title}
                    </h4>
                    <p className="mt-1 text-[0.82rem] font-semibold text-mute">
                      {job.department}
                    </p>
                    <p className="mt-2.5 text-[0.9rem] leading-relaxed text-mute">
                      {job.description}
                    </p>
                  </div>
                  <div className="mt-4 border-t border-line pt-3">
                    <button
                      type="button"
                      onClick={() => applyForJob(job.title)}
                      className="btn btn-teal w-full justify-center py-2 text-[0.88rem]"
                    >
                      <Icon name="Briefcase" className="size-4" />
                      Apply for this position
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        <div className="chips" id="tabs">
          {JOIN_TABS.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={`chip-btn${tabIndex === index ? ' on' : ''}`}
              aria-pressed={tabIndex === index}
              onClick={() => reset(index)}
            >
              <Icon name={item.icon} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="formbox" id="hub">
          <p id="intro">{tab.intro}</p>

          <form id="hf" onSubmit={handleSubmit}>
            {tab.fields.map((field) => {
              const id = `h${field.key}`;
              const value = values[field.key] ?? '';

              return (
                <div className={field.full ? 'full' : undefined} key={field.key}>
                  <label htmlFor={id}>{field.label}</label>

                  {field.type === 'textarea' ? (
                    <textarea
                      className="f"
                      id={id}
                      required={field.required}
                      value={value}
                      onChange={(event) =>
                        setValues((previous) => ({
                          ...previous,
                          [field.key]: event.target.value,
                        }))
                      }
                    />
                  ) : field.type === 'select' ? (
                    <>
                      <select
                        className="f"
                        id={id}
                        required={field.required}
                        value={value}
                        onChange={(event) =>
                          setValues((previous) => ({
                            ...previous,
                            [field.key]: event.target.value,
                          }))
                        }
                      >
                        <option value="">Choose one</option>
                        {(() => {
                          const baseOptions = field.options ?? [];
                          const dynamicOptions =
                            tab.id === 'career' && field.key === 'interest'
                              ? [
                                  ...openJobs.map((j) => j.title),
                                  ...baseOptions.filter(
                                    (opt) =>
                                      !openJobs.some((j) => j.title === opt),
                                  ),
                                ]
                              : baseOptions;
                          return dynamicOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ));
                        })()}
                        {field.key === 'interest' || field.key === 'programme' ? (
                          <option value="__custom__">
                            + Custom / Enter manually…
                          </option>
                        ) : null}
                      </select>
                      {value === '__custom__' ? (
                        <input
                          className="f mt-2"
                          type="text"
                          required={field.required}
                          placeholder={`Enter custom ${field.label.toLowerCase()}...`}
                          value={customValues[field.key] ?? ''}
                          onChange={(event) =>
                            setCustomValues((prev) => ({
                              ...prev,
                              [field.key]: event.target.value,
                            }))
                          }
                        />
                      ) : null}
                    </>
                  ) : (
                    <input
                      className="f"
                      id={id}
                      type={field.type}
                      required={field.required}
                      value={value}
                      onChange={(event) =>
                        setValues((previous) => ({
                          ...previous,
                          [field.key]: event.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              );
            })}

            <div className="full">
              <button className="btn btn-teal" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Prepare email'}
              </button>
            </div>
          </form>

          <div id="done" aria-live="polite">
            {done && (
              <>
                <b>
                  Almost done. Open the email and press Send
                  {done.kind === 'career' ? ', with your CV attached' : ''}.
                </b>
                <br />
                <span className="form-note">
                  {done.saved
                    ? 'Your details are saved. The email app opens with the same message.'
                    : `We could not save your details online. ${
                        done.error ?? ''
                      } The email app still works.`}
                </span>
                <br />
                <a className="btn btn-teal" href={done.mailto}>
                  Open email app
                </a>
                <button type="button" className="btn btn-navy" onClick={copy}>
                  {copied ? 'Copied' : 'Copy message'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
