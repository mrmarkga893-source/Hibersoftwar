'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { JOIN_TABS } from '@/content/site';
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
  const [tabIndex, setTabIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [done, setDone] = useState<DoneState | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const tab = JOIN_TABS[tabIndex];

  const reset = (index: number, nextValues: Record<string, string> = {}) => {
    setTabIndex(index);
    setValues(nextValues);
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

    const body = buildMessageBody(tab.fields, values);
    const mailto = buildMailto(tab.label, body);
    const payload = buildMessagePayload(tab, values);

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
            Send us a message, apply to join the team, or sign up for basic
            technology lessons.
          </p>
        </div>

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
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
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
