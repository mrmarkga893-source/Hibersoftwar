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
import { badgeClass, buttonClass, cardClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { downloadCsv } from '@/lib/export';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

export function PaymentsView({ state, today, busy, run }: ViewProps) {
  const { customers, invoices, projects } = state.data;
  const firstCustomer = customers[0]?.name ?? '';

  const [showAddModal, setShowAddModal] = useState(false);
  const [customer, setCustomer] = useState(firstCustomer);
  const [manualCustomer, setManualCustomer] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [due, setDue] = useState(addDaysIso(30));

  const getCustomerBalance = (customerName: string) => {
    const key = customerName.trim().toLowerCase();
    if (!key) {
      return {
        projectBudget: 0,
        paidTotal: 0,
        unpaidTotal: 0,
        remainingAfterPaid: 0,
        unbilledRemaining: 0,
      };
    }
    const projectBudget = projects
      .filter((p) => p.customer.trim().toLowerCase() === key)
      .reduce((sum, p) => sum + (p.budget || 0), 0);
    const custInvoices = invoices.filter(
      (i) => i.customer.trim().toLowerCase() === key,
    );
    const paidTotal = custInvoices
      .filter((i) => i.paid)
      .reduce((sum, i) => sum + (i.amount || 0), 0);
    const unpaidTotal = custInvoices
      .filter((i) => !i.paid)
      .reduce((sum, i) => sum + (i.amount || 0), 0);
    const remainingAfterPaid = Math.max(0, projectBudget - paidTotal);
    const unbilledRemaining = Math.max(
      0,
      projectBudget - paidTotal - unpaidTotal,
    );
    return {
      projectBudget,
      paidTotal,
      unpaidTotal,
      remainingAfterPaid,
      unbilledRemaining,
    };
  };

  const activeCustomerName =
    customer === '__manual__' ? manualCustomer : customer || firstCustomer;
  const activeBalance = getCustomerBalance(activeCustomerName);
  const enteredAmount = Math.max(0, Number(amount) || 0);
  const remainingAfterNewInvoice = Math.max(
    0,
    activeBalance.unbilledRemaining - enteredAmount,
  );

  const handleCustomerChange = (nextCustomer: string) => {
    setCustomer(nextCustomer);
    if (nextCustomer === '__manual__') {
      setAmount('');
      return;
    }
    const bal = getCustomerBalance(nextCustomer);
    if (bal.unbilledRemaining > 0) {
      setAmount(String(bal.unbilledRemaining));
      if (!description.trim()) {
        setDescription(
          bal.paidTotal > 0
            ? 'Remaining balance payment'
            : 'Project milestone payment',
        );
      }
    }
  };

  const [viewingId, setViewingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCustomer, setEditCustomer] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDue, setEditDue] = useState('');

  const byStatus = (status: ReturnType<typeof invoiceStatus>) =>
    invoices.filter((invoice) => invoiceStatus(invoice, today) === status);

  const totals: [string, ReturnType<typeof invoiceStatus>][] = [
    ['Collected', 'Paid'],
    ['Waiting', 'Pending'],
    ['Overdue', 'Overdue'],
  ];

  const addInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const isManual = customer === '__manual__';
    const chosenCustomer = (
      isManual ? manualCustomer : customer || firstCustomer
    ).trim();
    const value = Number(amount);
    if (
      !chosenCustomer ||
      !description.trim() ||
      !Number.isFinite(value) ||
      value < 1
    ) {
      return;
    }
    await run(async () => {
      if (
        isManual &&
        !customers.some(
          (c) => c.name.toLowerCase() === chosenCustomer.toLowerCase(),
        )
      ) {
        await portalApi.addCustomer({
          name: chosenCustomer,
          sector: 'General',
          contact: 'Manual entry',
        });
      }
      return portalApi.addInvoice({
        customer: chosenCustomer,
        description: description.trim(),
        amount: Math.round(value),
        due,
      });
    }, 'Invoice added');
    setDescription('');
    setAmount('');
    setShowAddModal(false);
    if (isManual) {
      setManualCustomer('');
      setCustomer(chosenCustomer);
    }
  };

  const startEdit = (inv: (typeof invoices)[number]) => {
    setViewingId(null);
    setEditingId(inv.id);
    setEditCustomer(inv.customer);
    setEditDescription(inv.description);
    setEditAmount(String(inv.amount));
    setEditDue(inv.due);
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>, id: number) => {
    event.preventDefault();
    const value = Number(editAmount);
    if (!editCustomer.trim() || !editDescription.trim() || value < 1) return;
    await run(
      () =>
        portalApi.updateInvoice(id, {
          customer: editCustomer.trim(),
          description: editDescription.trim(),
          amount: Math.round(value),
          due: editDue,
        }),
      'Invoice updated',
    );
    setEditingId(null);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">Payments</h1>
          <p className="text-mute">
            Invoices, what is paid and what is late. Late means past the due
            date and unpaid.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass('outline')}
            onClick={() =>
              downloadCsv(
                'hibret-invoices.csv',
                ['#', 'Invoice', 'Customer', 'For', 'Due', 'Amount (ETB)', 'Status'],
                invoices.map((inv, idx) => [
                  idx + 1,
                  inv.number,
                  inv.customer,
                  inv.description,
                  inv.due,
                  inv.amount,
                  invoiceStatus(inv, today),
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
            Add Invoice
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-[0.8rem]">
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

      {/* Horizontal Excel-style Invoices Table */}
      <div className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                <th className="w-10 px-3 py-3 text-center">#</th>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Customer</th>
                <th className="min-w-[200px] px-4 py-3">For</th>
                <th className="px-4 py-3">Due</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invoices.map((invoice, idx) => {
                const status = invoiceStatus(invoice, today);

                return (
                  <tr
                    key={invoice.id}
                    className="transition-colors hover:bg-[#f8faff]"
                  >
                    <td className="px-3 py-3 text-center font-bold text-mute">
                      {idx + 1}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-brand">
                      {invoice.number}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-ink">
                      {invoice.customer}
                    </td>
                    <td className="px-4 py-3 text-mute">
                      {invoice.description}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-mute">
                      {invoice.due}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-extrabold text-ink">
                      {etb(invoice.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={badgeClass(TONE[status] ?? 'b')}>
                        {status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          className={buttonClass('outline', { small: true })}
                          onClick={() => setViewingId(invoice.id)}
                        >
                          <Icon name="eye" />
                          View
                        </button>
                        {!invoice.paid ? (
                          <button
                            type="button"
                            className={buttonClass('outline', { small: true })}
                            onClick={() => startEdit(invoice)}
                          >
                            <Icon name="pencil" />
                            Edit
                          </button>
                        ) : null}
                        {status === 'Overdue' ? (
                          <button
                            type="button"
                            className={buttonClass('danger', { small: true })}
                            disabled={busy}
                            onClick={() =>
                              void run(
                                () => portalApi.remindInvoice(invoice.id),
                                `Reminder logged for ${invoice.customer}`,
                              )
                            }
                          >
                            Remind
                          </button>
                        ) : null}
                        {!invoice.paid ? (
                          <button
                            type="button"
                            className={buttonClass('primary', { small: true })}
                            disabled={busy}
                            onClick={() =>
                              void run(
                                () => portalApi.payInvoice(invoice.id),
                                `${invoice.number} marked paid`,
                              )
                            }
                          >
                            Mark paid
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PortalModal
        open={viewingId !== null}
        title="Invoice Details"
        onClose={() => setViewingId(null)}
      >
        {(() => {
          const inv = invoices.find((i) => i.id === viewingId);
          if (!inv) return null;
          const status = invoiceStatus(inv, today);
          return (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-page p-4">
                <div>
                  <span className="text-[0.76rem] font-extrabold uppercase tracking-wider text-brand">
                    {inv.number}
                  </span>
                  <h3 className="mt-1 text-[1.2rem] font-extrabold text-ink">
                    {inv.customer}
                  </h3>
                  <p className="mt-0.5 text-[0.92rem] text-mute">
                    {inv.description}
                  </p>
                </div>
                <span className={badgeClass(TONE[status] ?? 'b')}>
                  {status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-line p-3.5">
                  <small className="text-mute">Amount</small>
                  <div className="mt-0.5 text-[1.15rem] font-extrabold text-ink">
                    {etb(inv.amount)}
                  </div>
                </div>
                <div className="rounded-xl border border-line p-3.5">
                  <small className="text-mute">Due Date</small>
                  <div className="mt-0.5 text-[1.15rem] font-extrabold text-ink">
                    {inv.due}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                {!inv.paid ? (
                  <button
                    type="button"
                    className={buttonClass('outline')}
                    onClick={() => {
                      setViewingId(null);
                      startEdit(inv);
                    }}
                  >
                    <Icon name="pencil" />
                    Edit Invoice
                  </button>
                ) : null}
                <button
                  type="button"
                  className={buttonClass('primary')}
                  onClick={() => setViewingId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          );
        })()}
      </PortalModal>

      <PortalModal
        open={editingId !== null}
        title="Edit Invoice"
        onClose={() => setEditingId(null)}
      >
        {editingId !== null ? (
          <form
            onSubmit={(e) => void saveEdit(e, editingId)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="block text-[0.82rem] font-bold">
                Customer *
              </label>
              <input
                required
                value={editCustomer}
                onChange={(e) => setEditCustomer(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.82rem] font-bold">For *</label>
              <input
                required
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.82rem] font-bold">
                Amount (ETB) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.82rem] font-bold">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={editDue}
                onChange={(e) => setEditDue(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button
                type="button"
                className={buttonClass('outline')}
                onClick={() => setEditingId(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={buttonClass('primary')}
                disabled={busy}
              >
                <Icon name="check" />
                Save Changes
              </button>
            </div>
          </form>
        ) : null}
      </PortalModal>

      <PortalModal
        open={showAddModal}
        title="Add New Invoice"
        subtitle="Create an invoice for an existing or newly registered customer."
        onClose={() => setShowAddModal(false)}
      >
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => void addInvoice(event)}
        >
          <div>
            <label htmlFor="vc" className="block">
              Customer *
            </label>
            <select
              id="vc"
              value={customer}
              onChange={(event) => handleCustomerChange(event.target.value)}
            >
              {customers.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
              <option value="__manual__">
                + Register new customer manually…
              </option>
            </select>
            {customer === '__manual__' ? (
              <input
                type="text"
                required
                placeholder="Enter new customer name"
                value={manualCustomer}
                onChange={(event) => setManualCustomer(event.target.value)}
                className="mt-2"
              />
            ) : null}
          </div>

          {/* Automatic Customer Balance & Remaining Summary */}
          {activeCustomerName.trim() ? (
            <div className="rounded-xl border border-brand/25 bg-[#f4f7ff] p-3.5 text-[0.82rem] sm:col-span-2">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <b className="text-ink">
                  {activeCustomerName} — Payment &amp; Remaining Summary
                </b>
                {activeBalance.unbilledRemaining > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setAmount(String(activeBalance.unbilledRemaining))
                    }
                    className="rounded-lg bg-brand px-2.5 py-1 text-[0.74rem] font-bold text-white transition hover:opacity-90"
                  >
                    Use Remaining ({etb(activeBalance.unbilledRemaining)})
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-lg bg-white px-2.5 py-1.5">
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Project Budget
                  </span>
                  <b className="text-ink">{etb(activeBalance.projectBudget)}</b>
                </div>
                <div className="rounded-lg bg-white px-2.5 py-1.5">
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Already Paid
                  </span>
                  <b className="text-ok">{etb(activeBalance.paidTotal)}</b>
                </div>
                <div className="rounded-lg bg-white px-2.5 py-1.5">
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Pending Invoices
                  </span>
                  <b className="text-amber-700">
                    {etb(activeBalance.unpaidTotal)}
                  </b>
                </div>
                <div className="rounded-lg bg-white px-2.5 py-1.5">
                  <span className="block text-[0.7rem] font-bold uppercase text-mute">
                    Remaining Balance
                  </span>
                  <b className="text-brand">
                    {etb(activeBalance.unbilledRemaining)}
                  </b>
                </div>
              </div>
            </div>
          ) : null}
          <div>
            <label htmlFor="vp" className="block">
              For *
            </label>
            <input
              id="vp"
              required
              placeholder="e.g. Second milestone payment"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="va" className="block">
              Amount (ETB) *
            </label>
            <input
              id="va"
              type="number"
              min={1}
              required
              placeholder="e.g. 50000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            {activeBalance.projectBudget > 0 ? (
              <p className="mt-1 text-[0.75rem] font-semibold text-mute">
                Remaining after this invoice:{' '}
                <b className="text-brand">{etb(remainingAfterNewInvoice)}</b>
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="vd" className="block">
              Due Date *
            </label>
            <input
              id="vd"
              type="date"
              required
              value={due}
              onChange={(event) => setDue(event.target.value)}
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
              Add invoice
            </button>
          </div>
        </form>
      </PortalModal>
    </>
  );
}
