'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { etb, sumAmount, TONE } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass, chipClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { downloadCsv } from '@/lib/export';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

export function CustomersView({ state, busy, run }: ViewProps) {
  const { customers, invoices, projects } = state.data;

  const [showAddModal, setShowAddModal] = useState(false);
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
    setShowAddModal(false);
  };

  const activeCount = customers.filter((c) => c.status === 'Active').length;
  const prospectCount = customers.filter((c) => c.status === 'Prospect').length;
  const liveCount = customers.filter((c) => c.website).length;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">
            Customers and organisations
          </h1>
          <p className="text-mute">
            Everyone you work with. Choose who is shown on the public website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass('outline')}
            onClick={() =>
              downloadCsv(
                'hibret-customers.csv',
                ['#', 'Organisation', 'Sector', 'Contact', 'Status', 'On Website'],
                customers.map((c, idx) => [
                  idx + 1,
                  c.name,
                  c.sector,
                  c.contact,
                  c.status,
                  c.website ? 'Yes' : 'No',
                ]),
              )
            }
          >
            <Icon name="download" />
            Export Excel (CSV)
          </button>
          <button
            type="button"
            className={buttonClass('primary')}
            onClick={() => setShowAddModal(true)}
          >
            <Icon name="plus" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={cardClass}>
          <small>Total Customers</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold">
            {customers.length}
          </div>
        </div>
        <div className={cardClass}>
          <small>Active Clients</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold text-ok-ink">
            {activeCount}
          </div>
        </div>
        <div className={cardClass}>
          <small>Prospects</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold text-brand">
            {prospectCount}
          </div>
        </div>
        <div className={cardClass}>
          <small>Live on Website</small>
          <div className="mt-1 font-display text-[1.45rem] font-bold">
            {liveCount}
          </div>
        </div>
      </div>

      {/* Horizontal Excel-style Customer Table */}
      <div className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                <th className="w-10 px-3 py-3 text-center">#</th>
                <th className="px-4 py-3">Organisation</th>
                <th className="px-4 py-3">Sector</th>
                <th className="px-4 py-3">Contact Person</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Projects</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Owing</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((customer, idx) => {
                const key = `c:${customer.id}`;
                const own = invoices.filter(
                  (invoice) => invoice.customer === customer.name,
                );
                const projectCount = projects.filter(
                  (project) => project.customer === customer.name,
                ).length;
                const paidTotal = sumAmount(
                  own.filter((invoice) => invoice.paid),
                );
                const owingTotal = sumAmount(
                  own.filter((invoice) => !invoice.paid),
                );

                return (
                  <tr
                    key={customer.id}
                    className="transition-colors hover:bg-[#f8faff]"
                  >
                    <td className="px-3 py-3 text-center font-bold text-mute">
                      {idx + 1}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-ink">
                      {customer.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-mute">
                      {customer.sector}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-mute">
                      {customer.contact}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={badgeClass(TONE[customer.status] ?? 'b')}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-ink">
                      {projectCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-ok-ink">
                      {etb(paidTotal)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-ink">
                      {etb(owingTotal)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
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
                        {customer.website ? 'On website' : 'Hidden'}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PortalModal
        open={showAddModal}
        title="Add Customer / Organisation"
        subtitle="Register a new client or prospect organisation."
        onClose={() => setShowAddModal(false)}
      >
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => void addCustomer(event)}
        >
          <div className="sm:col-span-2">
            <label htmlFor="cn" className="block">
              Organisation name *
            </label>
            <input
              id="cn"
              required
              placeholder="e.g. Abyssinia Trading PLC"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="cs" className="block">
              Sector *
            </label>
            <input
              id="cs"
              required
              placeholder="e.g. Retail, Logistics, NGO"
              value={sector}
              onChange={(event) => setSector(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="cc" className="block">
              Contact person *
            </label>
            <input
              id="cc"
              required
              placeholder="e.g. Abebe Kebede"
              value={contact}
              onChange={(event) => setContact(event.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              className={buttonClass('outline')}
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={buttonClass('primary')}
              disabled={busy}
            >
              <Icon name="plus" />
              Add customer
            </button>
          </div>
        </form>
      </PortalModal>
    </>
  );
}
