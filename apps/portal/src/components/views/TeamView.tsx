'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { initials, NAV, ROLE_NAMES, ROLES } from '@/lib/portal';
import type { Role, ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';

export function TeamView({ state, busy, run }: ViewProps) {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('Trainer');
  const { pending, ask } = useConfirm();

  const addMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !title.trim() || !email.trim()) return;
    await run(
      () =>
        portalApi.addTeam({
          name: name.trim(),
          title: title.trim(),
          email: email.trim().toLowerCase(),
          role,
        }),
      'Member added',
    );
    setName('');
    setTitle('');
    setEmail('');
  };

  return (
    <>
      <h1>Team</h1>
      <p className="m">
        Add people and choose what they can see. New members sign in with the
        demo password.
      </p>

      <form className="card gf" onSubmit={(event) => void addMember(event)}>
        <div>
          <label htmlFor="tn">Full name</label>
          <input
            id="tn"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tp">Job title</label>
          <input
            id="tp"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="te">Email</label>
          <input
            id="te"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tr">Portal access</label>
          <select
            id="tr"
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
          >
            {ROLE_NAMES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn" disabled={busy}>
          <Icon name="user-plus" />
          Add member
        </button>
      </form>

      <div className="tg">
        {state.data.team.map((member) => {
          const key = `t:${member.id}`;
          const isMe = member.name === state.user.name;
          return (
            <div className="card tc" key={member.id}>
              <span className="av">{initials(member.name)}</span>
              <div>
                <b>{member.name}</b>
                <small>{member.title}</small>
                <span className="bd">{member.role}</span>
                <small>{member.email}</small>
              </div>
              {isMe ? null : (
                <button
                  type="button"
                  className="btn d"
                  aria-label={`Remove ${member.name}`}
                  disabled={busy}
                  onClick={() =>
                    ask(key, () =>
                      void run(
                        () => portalApi.removeTeam(member.id),
                        'Removed',
                      ),
                    )
                  }
                >
                  {pending === key ? (
                    'Confirm'
                  ) : (
                    <>
                      <Icon name="trash-2" />
                      Remove
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>What each role can see</h3>
        {ROLE_NAMES.map((item) => (
          <p key={item}>
            <b>{item}:</b>{' '}
            <span className="m">
              {ROLES[item].map((key) => NAV[key].label).join(', ')}
            </span>
          </p>
        ))}
      </div>
    </>
  );
}
