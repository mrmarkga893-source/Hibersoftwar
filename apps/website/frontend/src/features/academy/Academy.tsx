'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { saveNotification } from '@/lib/api';
import { CONTACT_EMAIL, COURSES, COURSE_LEVELS } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

type NoticeState = 'idle' | 'saving' | 'saved' | 'error';

interface Notice {
  state: NoticeState;
  mailto?: string;
}

export function Academy({
  onRegisterCourse,
}: {
  onRegisterCourse: (course: string) => void;
}) {
  const [level, setLevel] = useState('All');
  const [mine, setMine] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState<Notice>({ state: 'idle' });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('nx-courses');
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setMine(
          parsed.filter((item): item is string => typeof item === 'string'),
        );
      }
    } catch {
      // Ignore local storage errors and start with an empty list.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem('nx-courses', JSON.stringify(mine));
    } catch {
      // The list still works for this session when storage is blocked.
    }
  }, [mine, loaded]);

  const filtered = useMemo(
    () =>
      COURSES.filter((course) => level === 'All' || course.level === level),
    [level],
  );

  const toggle = (name: string) => {
    setMine((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name],
    );
    setNotice({ state: 'idle' });
  };

  const handleNotify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const clean = email.trim();
    if (!clean) return;

    const body = `Please notify me about: ${
      mine.join(', ') || 'all courses'
    }\nMy email: ${clean}`;
    const mailto = `mailto:${CONTACT_EMAIL}?subject=Course%20notice%20request&body=${encodeURIComponent(body)}`;

    setNotice({ state: 'saving', mailto });

    try {
      await saveNotification({ email: clean, courses: mine });
      setNotice({ state: 'saved', mailto });
    } catch {
      setNotice({ state: 'error', mailto });
    }
  };

  return (
    <section id="academy">
      <div className="wrap">
        <div className="head rv">
          <h2>Hibret Academy</h2>
          <p>
            Pick the skills you want, add courses to your list, and ask to be
            told when a class opens.
          </p>
        </div>

        <ol className="path">
          <li>Choose a course</li>
          <li>Ask for notice</li>
          <li>Join the class</li>
          <li>Build a real project</li>
        </ol>

        <div className="chips" id="lv">
          {COURSE_LEVELS.map((item) => (
            <button
              type="button"
              key={item}
              className={`chip-btn${level === item ? ' on' : ''}`}
              aria-pressed={level === item}
              onClick={() => setLevel(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="courses" id="courses">
          {filtered.map((course, index) => {
            const added = mine.includes(course.name);

            return (
              <article
                className="course"
                key={`${level}-${course.name}`}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <Icon name={course.icon} />
                <br />
                <small>{course.level}</small>
                <h3>{course.name}</h3>

                <details>
                  <summary>Planned outline</summary>
                  <ul>
                    {course.modules.map((module) => (
                      <li key={module}>{module}</li>
                    ))}
                  </ul>
                </details>

                <button
                  type="button"
                  className={`add${added ? ' sel' : ''}`}
                  aria-pressed={added}
                  onClick={() => toggle(course.name)}
                >
                  {added ? 'Added' : 'Add to my list'}
                </button>

                <button
                  type="button"
                  className="en"
                  onClick={() => onRegisterCourse(course.name)}
                >
                  Register
                </button>
              </article>
            );
          })}
        </div>

        <form className="notify" id="nf" onSubmit={handleNotify}>
          <div>
            <h3>
              <Icon name="BellRing" /> Get course notices
            </h3>
            <p id="mine" aria-live="polite">
              {mine.length
                ? `Your list: ${mine.join(', ')}`
                : 'Your list is empty. You will be asking about all courses.'}
            </p>
          </div>

          <input
            className="f"
            id="ne"
            type="email"
            required
            placeholder="Your email"
            aria-label="Your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <button
            className="btn btn-teal"
            type="submit"
            disabled={notice.state === 'saving'}
          >
            {notice.state === 'saving' ? 'Saving…' : 'Notify me'}
          </button>

          <p id="nd" aria-live="polite">
            {notice.state === 'saved' && (
              <>
                <b>Saved. Open the email app to send a copy.</b>{' '}
                <a className="btn btn-navy" href={notice.mailto}>
                  Open email app
                </a>
              </>
            )}
            {notice.state === 'error' && (
              <>
                <b>Could not save online. Open the email app to send it.</b>{' '}
                <a className="btn btn-navy" href={notice.mailto}>
                  Open email app
                </a>
              </>
            )}
          </p>
        </form>
      </div>
    </section>
  );
}
