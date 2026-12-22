'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import {
  addDaysIso,
  etb,
  invoiceStatus,
  plural,
  sumAmount,
  TONE,
} from '@/lib/portal';
import {
  badgeClass,
  buttonClass,
  cardClass,
  rowGridClass,
  rowHiddenClass,
} from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { Icon } from '../Icon';

const formClass =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4 rounded-[14px] border border-line bg-white p-[1.2rem]';

export function PaymentsView({ state, today, busy, run }: ViewProps) {
  const { customers, invoices } = state.data;
  const firstCustomer = customers[0]?.name ?? '';

  const [customer, setCustomer] = useState(firstCustomer);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [due, setDue] = useState(addDaysIso(30));

  const byStatus = (status: ReturnType<typeof invoiceStatus>) =>
    invoices.filter((invoice) => invoiceStatus(invoice, today) === status);

  const totals: [string, ReturnType<typeof invoiceStatus>][] = [
    ['Collected', 'Paid'],
    ['Waiting', 'Pending'],
    ['Overdue', 'Overdue'],
  ];

  const addInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const chosenCustomer = customer || firstCustomer;
    const value = Number(amount);
    if (
      !chosenCustomer ||
      !description.trim() ||
      !Number.isFinite(value) ||
      value < 1
    ) {
      return;
    }
    await run(
      () =>
        portalApi.addInvoice({
          customer: chosenCustomer,
          description: description.trim(),
          amount: Math.round(value),
          due,
        }),
      'Invoice added',
    );
    setDescription('');
    setAmount('');
  };

  return (
    <>
      <h1 className="font-display text-[1.7rem] font-bold">Payments</h1>
      <p className="text-mute">
        Invoices, what is paid and what is late. Late means past the due date
        and unpaid.
      </p>

      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-[0.8rem]">
        {totals.map(([label, status]) => {
          const list = byStatus(status);
          return (
            <div className={cardClass} key={label}>
              <b className="block font-display text-[1.45rem] font-extrabold leading-[1.1] text-ink">
                {etb(sumAmount(list))}
              </b>
              {label}, {plural(list.length, 'invoice')}
            </div>
          );
        })}
      </div>

      <form
        className={formClass}
        style={{ marginTop: '1rem' }}
        onSubmit={(event) => void addInvoice(event)}
      >
        <div>
          <label htmlFor="vc" className="block">
            Customer
          </label>
          <select
            id="vc"
            value={customer}
            onChange={(event) => setCustomer(event.target.value)}
          >
            {customers.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="vp" className="block">
            For
          </label>
          <input
            id="vp"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="va" className="block">
            Amount (ETB)
          </label>
          <input
            id="va"
            type="number"
            min="1"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="vd" className="block">
            Due date
          </label>
          <input
            id="vd"
            type="date"
            required
            value={due}
            onChange={(event) => setDue(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className={buttonClass('primary', { extra: 'mt-[0.7rem]' })}
          disabled={busy}
        >
          <Icon name="file-plus" />
          Add invoice
        </button>
      </form>

      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className={`${rowGridClass} text-[0.82rem] font-bold text-mute`}>
          <span>Customer</span>
          <span className={rowHiddenClass}>For</span>
          <span className={rowHiddenClass}>Due</span>
          <span>Status</span>
          <span />
        </div>
        {invoices.map((invoice) => {
          const status = invoiceStatus(invoice, today);
          return (
            <div className={rowGridClass} key={invoice.id}>
              <span>
                <b>{invoice.customer}</b>
                <small>{invoice.number}</small>
              </span>
              <span className={rowHiddenClass}>{invoice.description}</span>
              <span className={rowHiddenClass}>{invoice.due}</span>
              <span>
                <span className={badgeClass(TONE[status] ?? 'b')}>
                  {status}
                </span>
                <small>{etb(invoice.amount)}</small>
              </span>
              <span className="flex flex-wrap gap-[0.4rem]">
                {invoice.paid ? null : (
                  <>
                    {status === 'Overdue' ? (
                      <button
                        type="button"
                        className={buttonClass('danger', { small: true })}
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () => portalApi.remindInvoice(invoice.id),
                            `Reminder prepared for ${invoice.customer}`,
                          )
                        }
                      >
                        Remind
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className={buttonClass('outline', { small: true })}
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => portalApi.payInvoice(invoice.id),
                          'Marked as paid',
                        )
                      }
                    >
                      Mark paid
                    </button>
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
