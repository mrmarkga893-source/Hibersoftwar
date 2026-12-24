'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

interface CollabFlow {
  id: string;
  label: string;
  badge: string;
  summary: string;
  steps: {
    actor: string;
    icon: string;
    action: string;
    detail: string;
  }[];
}

const COLLAB_FLOWS: CollabFlow[] = [
  {
    id: 'commerce-cargo',
    label: 'Retail, Inventory & Cargo',
    badge: 'Supply Chain Sync',
    summary:
      'Shops, wholesalers, and cargo firms work together seamlessly on one connected pipeline.',
    steps: [
      {
        actor: 'E-commerce / POS Shop',
        icon: 'ShoppingCart',
        action: 'Customer places an order',
        detail: 'Online store or supermarket POS confirms payment.',
      },
      {
        actor: 'Warehouse Inventory',
        icon: 'Package',
        action: 'Stock updates automatically',
        detail: 'Multi-branch stock deducts and triggers supplier reorder.',
      },
      {
        actor: 'Cargo & Logistics',
        icon: 'Truck',
        action: 'Waybill & driver assigned',
        detail: 'Shipment tracking code sent to both seller and buyer.',
      },
      {
        actor: 'ERP & Finance',
        icon: 'ChartColumn',
        action: 'Live revenue & audit',
        detail: 'Invoices, commissions and daily reports settle instantly.',
      },
    ],
  },
  {
    id: 'hospitality-erp',
    label: 'Hospitality & Payments',
    badge: 'Service Automation',
    summary:
      'Restaurants, hotels, and payment providers connect guest experience directly to kitchen and finance.',
    steps: [
      {
        actor: 'Guest Table / Room',
        icon: 'QrCode',
        action: 'Scans QR digital menu',
        detail: 'Browse live menu, customize items and place order.',
      },
      {
        actor: 'Kitchen & Stock',
        icon: 'UtensilsCrossed',
        action: 'Realtime kitchen display',
        detail: 'Orders appear instantly and deduct ingredient stock.',
      },
      {
        actor: 'Payment Gateway',
        icon: 'CreditCard',
        action: 'Mobile & card checkout',
        detail: 'Verified digital receipt issued without queuing.',
      },
      {
        actor: 'Management Portal',
        icon: 'Layers',
        action: 'Unified daily summary',
        detail: 'Owners track sales, staff shifts and stock live.',
      },
    ],
  },
  {
    id: 'partner-hub',
    label: 'B2B Partner Collaboration',
    badge: 'Co-Build & Integrate',
    summary:
      'Technology, fintech, and enterprise partners co-build new systems with Hibret from idea to launch.',
    steps: [
      {
        actor: 'Partner Organization',
        icon: 'Building2',
        action: 'Submits proposal & PDFs',
        detail: 'Sign up on Partner Portal and upload docs or mockups.',
      },
      {
        actor: 'Hibret AI Assistant',
        icon: 'Bot',
        action: 'Instant document analysis',
        detail: 'Reviews scope and recommends the right architecture.',
      },
      {
        actor: 'Hibret Co-Founders',
        icon: 'ShieldCheck',
        action: 'Approves & unlocks hub',
        detail: 'Staff Portal approval activates full Partner Dashboard.',
      },
      {
        actor: 'Joint Delivery',
        icon: 'MessageCircle',
        action: 'Live chat & file sharing',
        detail: 'Collaborate in real time with milestones and shared files.',
      },
    ],
  },
];

export function BusinessCollaboration() {
  const [activeId, setActiveId] = useState(COLLAB_FLOWS[0].id);
  const current =
    COLLAB_FLOWS.find((flow) => flow.id === activeId) ?? COLLAB_FLOWS[0];

  return (
    <section id="collaboration" className="bg-[#f8faff]">
      <div className="wrap">
        <div className="head rv">
          <span className="pill mb-3 inline-flex items-center gap-1.5">
            <Icon name="Workflow" className="size-3.5" />
            Connected Business Ecosystem
          </span>
          <h2>How different businesses collaborate &amp; work together</h2>
          <p>
            Our systems are built to connect — so shops, warehouses, cargo
            networks, payment gateways and partners operate as one clear,
            unified workflow.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {COLLAB_FLOWS.map((flow) => {
              const active = flow.id === current.id;
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => setActiveId(flow.id)}
                  className={`rounded-full border px-4 py-2 text-[0.88rem] font-bold transition ${
                    active
                      ? 'border-brand bg-brand text-white shadow-sm'
                      : 'border-line bg-white text-ink hover:border-brand/50 hover:text-brand'
                  }`}
                >
                  {flow.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-[24px] border border-line bg-white p-6 shadow-[0_14px_40px_rgba(18,24,42,0.05)] sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
            <div>
              <span className="rounded-full bg-[#eef2ff] px-3 py-1 text-[0.75rem] font-extrabold text-brand">
                {current.badge}
              </span>
              <h3 className="mt-2 text-[1.28rem] font-extrabold text-ink">
                {current.label}
              </h3>
              <p className="mt-1 text-[0.94rem] text-mute">{current.summary}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/partner?mode=signup"
                className="btn btn-teal px-4 py-2 text-[0.88rem]"
              >
                <Icon name="UserPlus" className="size-4" />
                Collaborate as Partner
              </Link>
              <a
                href="#planner"
                className="rounded-xl border border-line bg-white px-4 py-2 text-[0.88rem] font-bold text-ink transition hover:border-brand hover:text-brand"
              >
                Plan Integration
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {current.steps.map((step, index) => (
              <div
                key={step.actor}
                className="relative flex flex-col justify-between rounded-2xl border border-line bg-[#f8faff] p-5 transition hover:-translate-y-0.5 hover:border-brand/40"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand text-white">
                      <Icon name={step.icon} className="size-5" />
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[0.74rem] font-extrabold text-brand">
                      Step {index + 1}
                    </span>
                  </div>
                  <div className="text-[0.78rem] font-extrabold uppercase tracking-wider text-brand">
                    {step.actor}
                  </div>
                  <h4 className="mt-1 text-[1.02rem] font-extrabold text-ink">
                    {step.action}
                  </h4>
                  <p className="mt-1.5 text-[0.88rem] leading-relaxed text-mute">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
