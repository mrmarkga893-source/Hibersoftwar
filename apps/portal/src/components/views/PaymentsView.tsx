'use client';

import { useState, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { addDaysIso, etb, invoiceStatus, plural, sumAmount, TONE } from '@/lib/portal';
import type { ViewProps } from '@/lib/types';
import { Icon } from '../Icon';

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
    if (!chosenCustomer || !description.trim() || !Number.isFinite(value) || value < 1) {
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
      <h1>Payments</h1>
      <p className="m">
        Invoices, what is paid and what is late. Late means past the due date
        and unpaid.
      </p>

      <div className="kp">
        {totals.map(([label, status]) => {
          const list = byStatus(status);
          return (
            <div className="card" key={label}>
              <b className="s">{etb(sumAmount(list))}</b>
              {label}, {plural(list.length, 'invoice')}
            </div>
          );
        })}
      </div>

      <form
        className="card gf"
        style={{ marginTop: '1rem' }}
        onSubmit={(event) => void addInvoice(event)}
      >
        <div>
          <label htmlFor="vc">Customer</label>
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
          <label htmlFor="vp">For</label>
          <input
            id="vp"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="va">Amount (ETB)</label>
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
          <label htmlFor="vd">Due date</label>
          <input
            id="vd"
            type="date"
            required
            value={due}
            onChange={(event) => setDue(event.target.value)}
          />
        </div>
        <button type="submit" className="btn" disabled={busy}>
          <Icon name="file-plus" />
          Add invoice
        </button>
      </form>

      <div className="card tl">
        <div className="row h">
          <span>Customer</span>
          <span>For</span>
          <span>Due</span>
          <span>Status</span>
          <span />
        </div>
        {invoices.map((invoice) => {
          const status = invoiceStatus(invoice, today);
          return (
            <div className="row" key={invoice.id}>
              <span>
                <b>{invoice.customer}</b>
                <small>{invoice.number}</small>
              </span>
              <span>{invoice.description}</span>
              <span>{invoice.due}</span>
              <span>
                <span className={`bd ${TONE[status] ?? 'b'}`}>{status}</span>
                <small>{etb(invoice.amount)}</small>
              </span>
              <span className="acts">
                {invoice.paid ? null : (
                  <>
                    {status === 'Overdue' ? (
                      <button
                        type="button"
                        className="btn d"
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
                      className="btn o"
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
