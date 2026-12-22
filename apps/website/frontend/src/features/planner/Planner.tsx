'use client';

import { useMemo, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { CONTACT_EMAIL, PLANNER_TOPICS } from '@/content/site';
import { savePlan } from '@/lib/api';
import { buildPlannerPlan, findPlannerHits } from './planner-engine';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function Planner() {
  const [idea, setIdea] = useState('');
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const hits = useMemo(() => findPlannerHits(idea, picked), [idea, picked]);
  const plan = useMemo(() => buildPlannerPlan(idea, hits), [idea, hits]);

  const toggle = (index: number) => {
    setPicked((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
    setSaveState('idle');
  };

  const mailto = `mailto:${CONTACT_EMAIL}?subject=Project%20enquiry&body=${encodeURIComponent(plan.body)}`;

  const handleEmail = () => {
    if (saveState === 'saving') return;
    setSaveState('saving');
    void savePlan({
      need: plan.need,
      services: plan.services,
      similarWork: plan.similarWork,
    })
      .then(() => setSaveState('saved'))
      .catch(() => setSaveState('error'));
  };

  return (
    <section id="planner">
      <div className="wrap">
        <div className="head rv">
          <h2>Plan your project</h2>
          <p>
            Describe your need or tap a topic. We suggest the services and a
            similar project.
          </p>
        </div>

        <div className="plan">
          <div className="rv">
            <label htmlFor="idea">What do you need?</label>
            <textarea
              className="f"
              id="idea"
              placeholder="e.g. A restaurant menu with QR ordering and kitchen display"
              value={idea}
              onChange={(event) => {
                setIdea(event.target.value);
                setSaveState('idle');
              }}
            />
            <div className="chips" id="need">
              {PLANNER_TOPICS.map((topic, index) => {
                const active = picked.has(index);
                return (
                  <button
                    type="button"
                    key={topic.name}
                    className={`chip-btn${active ? ' on' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggle(index)}
                  >
                    <Icon name={topic.icon} />
                    {topic.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div id="res" className="rv" aria-live="polite">
            {hits.length === 0 ? (
              <>
                <h3>Your plan appears here</h3>
                <p>Type a sentence or tap a topic to start.</p>
              </>
            ) : (
              <>
                <h3>Suggested for you</h3>
                <ul>
                  {hits.map(({ topic }) => (
                    <li key={topic.name}>
                      <Icon name={topic.icon} />
                      {topic.name}
                    </li>
                  ))}
                </ul>
                {plan.similarWork.length > 0 && (
                  <p>Similar work: {plan.similarWork.join(', ')}</p>
                )}
                <p>
                  <br />
                  <a
                    className="btn btn-teal"
                    href={mailto}
                    onClick={handleEmail}
                  >
                    Email this plan
                  </a>
                </p>
                <p className="plan-note" aria-live="polite">
                  {saveState === 'saved' && 'Plan saved.'}
                  {saveState === 'error' &&
                    'Plan could not be saved online. The email still works.'}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
