'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { etb, plural, sumAmount, TONE } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass, chipClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';

const formClass =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4 rounded-[14px] border border-line bg-white p-[1.2rem]';

export function CustomersView({ state, busy, run }: ViewProps) {
  const { customers, invoices, projects } = state.data;

  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [contact, setContact] = useState('');
  const { pending, ask } = useConfirm();

  const addCustomer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !sector.trim() || !contact.trim()) return;
    await run(
      () =>
        portalApi.addCustomer({
          name: name.trim(),
          sector: sector.trim(),
          contact: contact.trim(),
        }),
      'Customer added',
    );
    setName('');
    setSector('');
    setContact('');
  };

  return (
    <>
      <h1 className="font-display text-[1.7rem] font-bold">
        Customers and organisations
      </h1>
      <p className="text-mute">
        Everyone you work with. Choose who is shown on the public website.
      </p>

      <form className={formClass} onSubmit={(event) => void addCustomer(event)}>
        <div>
          <label htmlFor="cn" className="block">
            Organisation name
          </label>
          <input
            id="cn"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="cs" className="block">
            Sector
          </label>
          <input
            id="cs"
            required
            value={sector}
            onChange={(event) => setSector(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="cc" className="block">
            Contact person
          </label>
          <input
            id="cc"
            required
            value={contact}
            onChange={(event) => setContact(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className={buttonClass('primary', { extra: 'mt-[0.7rem]' })}
          disabled={busy}
        >
          <Icon name="plus" />
          Add customer
        </button>
      </form>

      <div className="my-4 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[0.8rem]">
        {customers.map((customer) => {
          const key = `c:${customer.id}`;
          const own = invoices.filter(
            (invoice) => invoice.customer === customer.name,
          );
          const projectCount = projects.filter(
            (project) => project.customer === customer.name,
          ).length;
          const paidTotal = sumAmount(own.filter((invoice) => invoice.paid));
          const owingTotal = sumAmount(own.filter((invoice) => !invoice.paid));

          return (
            <div className={cardClass} key={customer.id}>
              <div className="flex items-center justify-between gap-2">
                <b>{customer.name}</b>
                <span className={badgeClass(TONE[customer.status] ?? 'b')}>
                  {customer.status}
                </span>
              </div>
              <small>
                {customer.sector}, contact {customer.contact}
              </small>
              <p className="my-2">
                {plural(projectCount, 'project')}. Paid {etb(paidTotal)}, owing{' '}
                {etb(owingTotal)}.
              </p>
              <div className="mt-[0.6rem] flex items-center justify-between gap-2">
                <button
                  type="button"
                  className={chipClass(customer.website)}
                  aria-pressed={customer.website}
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => portalApi.toggleCustomerWebsite(customer.id),
                      customer.website
                        ? 'Hidden from the website'
                        : 'Shown on the website',
                    )
                  }
                >
                  On website
                </button>
                <button
                  type="button"
                  className={buttonClass('danger', { small: true })}
                  aria-label={`Remove ${customer.name}`}
                  disabled={busy}
                  onClick={() =>
                    ask(key, () =>
                      void run(
                        () => portalApi.removeCustomer(customer.id),
                        'Removed',
                      ),
                    )
                  }
                >
                  {pending === key ? 'Confirm' : <Icon name="trash-2" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
