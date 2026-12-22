'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { etb, plural, sumAmount, TONE } from '@/lib/portal';
import type { ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';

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
      <h1>Customers and organisations</h1>
      <p className="m">
        Everyone you work with. Choose who is shown on the public website.
      </p>

      <form className="card gf" onSubmit={(event) => void addCustomer(event)}>
        <div>
          <label htmlFor="cn">Organisation name</label>
          <input
            id="cn"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="cs">Sector</label>
          <input
            id="cs"
            required
            value={sector}
            onChange={(event) => setSector(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="cc">Contact person</label>
          <input
            id="cc"
            required
            value={contact}
            onChange={(event) => setContact(event.target.value)}
          />
        </div>
        <button type="submit" className="btn" disabled={busy}>
          <Icon name="plus" />
          Add customer
        </button>
      </form>

      <div className="cg">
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
            <div className="card" key={customer.id}>
              <div className="ft" style={{ margin: 0 }}>
                <b>{customer.name}</b>
                <span className={`bd ${TONE[customer.status] ?? 'b'}`}>
                  {customer.status}
                </span>
              </div>
              <small>
                {customer.sector}, contact {customer.contact}
              </small>
              <p>
                {plural(projectCount, 'project')}. Paid {etb(paidTotal)}, owing{' '}
                {etb(owingTotal)}.
              </p>
              <div className="ft">
                <button
                  type="button"
                  className={`ch${customer.website ? ' on' : ''}`}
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
                  className="btn d"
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
