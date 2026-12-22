'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { initials, NAV, ROLE_NAMES, ROLES } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass } from '@/lib/ui';
import type { Role, ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';

const labelClass = 'font-bold';
const formClass =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4 rounded-[14px] border border-line bg-white p-[1.2rem]';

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
      <h1 className="font-display text-[1.7rem] font-bold">Team</h1>
      <p className="text-mute">
        Add people and choose what they can see. New members sign in with the
        demo password.
      </p>

      <form className={formClass} onSubmit={(event) => void addMember(event)}>
        <div>
          <label htmlFor="tn" className="block">
            Full name
          </label>
          <input
            id="tn"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tp" className="block">
            Job title
          </label>
          <input
            id="tp"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="te" className="block">
            Email
          </label>
          <input
            id="te"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tr" className="block">
            Portal access
          </label>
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
        <button
          type="submit"
          className={buttonClass('primary', { extra: 'mt-[0.7rem]' })}
          disabled={busy}
        >
          <Icon name="user-plus" />
          Add member
        </button>
      </form>

      <div className="my-4 grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-[0.8rem]">
        {state.data.team.map((member) => {
          const key = `t:${member.id}`;
          const isMe = member.name === state.user.name;
          return (
            <div
              className={`${cardClass} flex flex-wrap items-start gap-[0.8rem]`}
              key={member.id}
            >
              <span className="grid size-[42px] flex-none place-items-center rounded-full bg-brand font-extrabold text-white">
                {initials(member.name)}
              </span>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <b>{member.name}</b>
                <small>{member.title}</small>
                <span className="mb-1 block w-fit">
                  <span className={badgeClass('b')}>{member.role}</span>
                </span>
                <small>{member.email}</small>
              </div>
              {isMe ? null : (
                <button
                  type="button"
                  className={buttonClass('danger')}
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

      <div className={cardClass}>
        <h3 className={`${labelClass} font-display`}>What each role can see</h3>
        {ROLE_NAMES.map((item) => (
          <p key={item}>
            <b>{item}:</b>{' '}
            <span className="text-mute">
              {ROLES[item].map((key) => NAV[key].label).join(', ')}
            </span>
          </p>
        ))}
      </div>
    </>
  );
}
