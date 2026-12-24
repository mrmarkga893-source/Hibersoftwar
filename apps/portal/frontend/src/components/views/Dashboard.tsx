'use client';

import {
  etb,
  NAV,
  pipelineBarData,
  plural,
  STAGES,
  sumAmount,
  TONE,
  invoiceStatus,
  type Tone,
} from '@/lib/portal';
import { badgeClass, barToneClass, cardClass } from '@/lib/ui';
import type { ViewKey, ViewProps } from '@/lib/types';
import { Icon } from '../Icon';
import {
  DashboardCharts,
  type BarColumn,
  type PieSlice,
} from './DashboardCharts';

function Bar({ segments }: { segments: { tone: Tone; count: number }[] }) {
  return (
    <div className="my-[0.4rem] flex h-[10px] overflow-hidden rounded-[9px] bg-line">
      {segments.map((segment, index) => (
        <i
          key={index}
          className={`block ${barToneClass(segment.tone)}`}
          style={{ flex: segment.count }}
        />
      ))}
    </div>
  );
}

export function Dashboard({ state, today, go }: ViewProps) {
  const { user, permissions, data } = state;
  const allowed = (area: ViewKey) => permissions.includes(area);

  const byStatus = (status: ReturnType<typeof invoiceStatus>) =>
    data.invoices.filter((invoice) => invoiceStatus(invoice, today) === status);

  const overdue = byStatus('Overdue');
  const pending = byStatus('Pending');
  const paid = byStatus('Paid');
  const late = data.projects.filter(
    (project) => project.stage !== 'Delivered' && project.due < today,
  );
  const newRequests = data.pipelines.req.entries.filter(
    (entry) => entry.status === 'New' && !entry.owner,
  );
  const newStudents = data.pipelines.stu.entries.filter(
    (entry) => entry.status === 'New' && !entry.owner,
  );
  const newApplications = data.pipelines.app.entries.filter(
    (entry) => entry.status === 'New',
  );
  const openRequests = data.pipelines.req.entries.filter(
    (entry) => !['Won', 'Lost'].includes(entry.status),
  );

  const attention: { area: ViewKey; urgent: boolean; text: string }[] = [];
  if (allowed('pay') && overdue.length) {
    attention.push({
      area: 'pay',
      urgent: true,
      text: `${plural(overdue.length, 'overdue invoice')} worth ${etb(
        sumAmount(overdue),
      )}. Remind the customer.`,
    });
  }
  if (allowed('prj') && late.length) {
    attention.push({
      area: 'prj',
      urgent: true,
      text: `${plural(late.length, 'project')} past the due date: ${late
        .map((project) => project.name)
        .join(', ')}`,
    });
  }
  if (allowed('req') && newRequests.length) {
    attention.push({
      area: 'req',
      urgent: false,
      text: `${plural(newRequests.length, 'new request')} with nobody assigned`,
    });
  }
  if (allowed('stu') && newStudents.length) {
    attention.push({
      area: 'stu',
      urgent: false,
      text: `${plural(newStudents.length, 'new student or intern')} to contact`,
    });
  }
  if (allowed('app') && newApplications.length) {
    attention.push({
      area: 'app',
      urgent: false,
      text: `${plural(newApplications.length, 'new join application')} to review`,
    });
  }

  const primaryKpis: {
    area: ViewKey;
    label: string;
    value: string;
    sub: string;
    accent: string;
    small?: boolean;
  }[] = (
    [
      {
        area: 'pay',
        label: 'Collected Revenue',
        value: etb(sumAmount(paid)),
        sub: `${paid.length} paid invoices`,
        accent: '#078930',
        small: true,
      },
      {
        area: 'pay',
        label: 'Pending & Overdue',
        value: etb(sumAmount(data.invoices.filter((invoice) => !invoice.paid))),
        sub: `${overdue.length} overdue`,
        accent: overdue.length > 0 ? '#dc2626' : '#2f5bff',
        small: true,
      },
      {
        area: 'prj',
        label: 'Active Projects',
        value: String(
          data.projects.filter((project) => project.stage !== 'Delivered')
            .length,
        ),
        sub: `${data.projects.length} total projects`,
        accent: '#2f5bff',
      },
      {
        area: 'req',
        label: 'Open Requests',
        value: String(openRequests.length),
        sub: `${newStudents.length + newApplications.length} students & apps`,
        accent: '#7c3aed',
      },
    ] satisfies {
      area: ViewKey;
      label: string;
      value: string;
      sub: string;
      accent: string;
      small?: boolean;
    }[]
  ).filter((kpi) => allowed(kpi.area));

  const secondaryStats: { area: ViewKey; label: string; value: number }[] = (
    [
      { area: 'cus', label: 'Customers', value: data.customers.length },
      { area: 'team', label: 'Team Members', value: data.team.length },
      {
        area: 'site',
        label: 'Live Images',
        value: data.media.filter((item) => item.live).length,
      },
      {
        area: 'prt',
        label: 'Live Partners',
        value: (data.partners ?? []).filter((p) => p.website).length,
      },
    ] satisfies { area: ViewKey; label: string; value: number }[]
  ).filter((item) => allowed(item.area));

  const pipelineBars = (['stu', 'app', 'req'] as const)
    .filter((kind) => allowed(kind))
    .map((kind) => {
      const bar = pipelineBarData(data, kind);
      return (
        <div key={kind}>
          <p>
            <b>{bar.title}</b>
          </p>
          <Bar
            segments={bar.counts.map((item) => ({
              tone: TONE[item.status] ?? 'b',
              count: item.count,
            }))}
          />
          <p className="text-mute">{bar.summary}</p>
        </div>
      );
    });

  const hasBars = pipelineBars.length > 0 || allowed('prj') || allowed('pay');

  const dayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const activity = data.log.filter((item) => allowed(item.kind)).slice(0, 7);

  const pieSlices: PieSlice[] = [
    {
      label: 'Paid Invoices',
      value: sumAmount(paid),
      amountLabel: etb(sumAmount(paid)),
      color: '#078930',
      count: paid.length,
    },
    {
      label: 'Pending',
      value: sumAmount(pending),
      amountLabel: etb(sumAmount(pending)),
      color: '#2f5bff',
      count: pending.length,
    },
    {
      label: 'Overdue',
      value: sumAmount(overdue),
      amountLabel: etb(sumAmount(overdue)),
      color: '#dc2626',
      count: overdue.length,
    },
  ];

  const barColumns: BarColumn[] = (
    [
      {
        label: 'Students',
        value: data.pipelines.stu.entries.length,
        color: '#2f5bff',
        area: 'stu',
        subtitle: 'Students & interns',
      },
      {
        label: 'Apps',
        value: data.pipelines.app.entries.length,
        color: '#7c3aed',
        area: 'app',
        subtitle: 'Join applications',
      },
      {
        label: 'Requests',
        value: data.pipelines.req.entries.length,
        color: '#0d9488',
        area: 'req',
        subtitle: 'Organisation requests',
      },
      {
        label: 'Projects',
        value: data.projects.length,
        color: '#078930',
        area: 'prj',
        subtitle: 'Active & delivered',
      },
      {
        label: 'Customers',
        value: data.customers.length,
        color: '#f59e0b',
        area: 'cus',
        subtitle: 'Active & prospects',
      },
      {
        label: 'Partners',
        value: (data.partners ?? []).filter((p) => p.website).length,
        color: '#ec4899',
        area: 'site',
        subtitle: 'Live on website',
      },
    ] satisfies BarColumn[]
  ).filter((col) => allowed(col.area));

  return (
    <div className="grid gap-5">
      {/* Executive Welcome Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-line bg-gradient-to-r from-white via-[#f8faff] to-[#eef2ff] px-6 py-5 shadow-[0_6px_24px_rgba(14,26,48,0.04)]">
        <div>
          <h1 className="font-display text-[1.75rem] font-extrabold tracking-tight text-ink">
            Good day, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-0.5 text-[0.9rem] text-mute">
            {dayLabel} · Signed in as <b className="text-ink">{user.role}</b>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowed('site') ? (
            <button
              type="button"
              onClick={() => go('site')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-[0.84rem] font-bold text-ink shadow-xs transition hover:border-brand hover:text-brand"
            >
              <Icon name="globe" />
              Manage Website
            </button>
          ) : null}
          {allowed('prt') ? (
            <button
              type="button"
              onClick={() => go('prt')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-[0.84rem] font-bold text-ink shadow-xs transition hover:border-brand hover:text-brand"
            >
              <Icon name="handshake" />
              Manage Partners
            </button>
          ) : null}
          {allowed('prj') ? (
            <button
              type="button"
              onClick={() => go('prj')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-[0.84rem] font-bold text-white shadow-xs transition hover:bg-[#2449d8]"
            >
              <Icon name="kanban" />
              Projects
            </button>
          ) : null}
        </div>
      </div>

      {/* 4 Balanced Hero KPIs */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {primaryKpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => go(kpi.area)}
            className="group relative flex items-start justify-between gap-3 overflow-hidden rounded-[16px] border border-line bg-white p-5 text-left shadow-[0_4px_18px_rgba(14,26,48,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-[0_12px_26px_rgba(47,91,255,0.12)]"
          >
            <span
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ backgroundColor: kpi.accent }}
            />
            <span className="min-w-0">
              <span className="block text-[0.8rem] font-bold uppercase tracking-wider text-mute">
                {kpi.label}
              </span>
              <b
                className={`mt-1.5 block whitespace-nowrap font-display font-extrabold leading-none text-ink ${
                  kpi.small ? 'text-[1.45rem]' : 'text-[1.95rem]'
                }`}
              >
                {kpi.value}
              </b>
              <span className="mt-1.5 block text-[0.78rem] font-semibold text-mute">
                {kpi.sub}
              </span>
            </span>
            <span className="grid size-10 flex-none place-items-center rounded-xl bg-tint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
              <Icon name={NAV[kpi.area].icon} />
            </span>
          </button>
        ))}
      </div>

      {/* Charts: Pie Chart & Bar Graph (Above the Fold) */}
      <DashboardCharts
        pieSlices={pieSlices}
        pieTitle="Invoice & Revenue Breakdown"
        pieSubtitle="Hover or tap a slice to inspect Paid, Pending and Overdue totals"
        barColumns={barColumns}
        barTitle="Operations & Pipeline Bar Graph"
        barSubtitle="Volume across pipelines, projects, customers and partners"
        onNavigate={go}
      />

      {/* Needs Attention + Quick Workspace Counts */}
      <div className={`${cardClass} shadow-[0_4px_18px_rgba(14,26,48,0.03)]`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-[1.05rem] font-bold">
            Needs your attention
            {attention.length ? (
              <span
                className={badgeClass(
                  attention.some((item) => item.urgent) ? 'x' : 'w',
                )}
              >
                {attention.length}
              </span>
            ) : null}
          </h3>
          <div className="flex flex-wrap gap-2">
            {secondaryStats.map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => go(stat.area)}
                className="rounded-full border border-line bg-page px-3 py-1 text-[0.78rem] font-bold text-ink transition hover:border-brand hover:text-brand"
              >
                {stat.value} {stat.label}
              </button>
            ))}
          </div>
        </div>
        {attention.length ? (
          <div className="mt-3 grid gap-1.5">
            {attention.map((item) => (
              <button
                key={item.area + item.text}
                type="button"
                className="group flex w-full items-center gap-3 rounded-xl border border-transparent bg-page/60 px-3 py-2.5 text-left transition-colors hover:border-brand/30 hover:bg-tint/60"
                onClick={() => go(item.area)}
              >
                <span
                  className={`grid size-8 flex-none place-items-center rounded-lg ${
                    item.urgent
                      ? 'bg-danger-bg text-danger'
                      : 'bg-tint text-brand'
                  }`}
                >
                  <Icon name={item.urgent ? 'triangle-alert' : 'bell'} />
                </span>
                <span className="min-w-0 flex-1 text-[0.9rem] font-medium text-ink">
                  {item.text}
                </span>
                <span className="flex-none text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-brand">
                  <Icon name="arrow-right" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-mute">
            <span className="grid size-7 place-items-center rounded-full bg-ok-bg text-ok-ink">
              <Icon name="check" />
            </span>
            All caught up. Nothing is waiting.
          </p>
        )}
      </div>

      <div className="my-4 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
        {hasBars ? (
          <div className={cardClass}>
            <h3>Pipelines</h3>
            {pipelineBars}
            {allowed('prj') ? (
              <div>
                <p>
                  <b>Projects</b>
                </p>
                <Bar
                  segments={STAGES.map((stage) => ({
                    tone: TONE[stage] ?? 'b',
                    count: data.projects.filter(
                      (project) => project.stage === stage,
                    ).length,
                  }))}
                />
                <p className="text-mute">
                  {STAGES.map(
                    (stage) =>
                      `${stage} ${
                        data.projects.filter(
                          (project) => project.stage === stage,
                        ).length
                      }`,
                  ).join(', ')}
                </p>
              </div>
            ) : null}
            {allowed('pay') ? (
              <div>
                <p>
                  <b>Payments</b>
                </p>
                <Bar
                  segments={[
                    { tone: 'o', count: sumAmount(paid) },
                    { tone: 'w', count: sumAmount(pending) },
                    { tone: 'x', count: sumAmount(overdue) },
                  ]}
                />
                <p className="text-mute">Paid, pending and overdue</p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={cardClass}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-[1.02rem] font-bold text-ink">
                Recent Activity Across Portal & Website
              </h3>
              <p className="text-[0.8rem] text-mute">
                Live actions across modules. Click any entry to jump straight to that workspace.
              </p>
            </div>
            <span className={badgeClass('b')}>{activity.length} recent</span>
          </div>
          {activity.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-[#f8fafc] px-4 py-5 text-center text-[0.85rem] text-mute">
              No recent activity recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {activity.map((item, index) => (
                <button
                  key={`${item.at}-${index}`}
                  type="button"
                  onClick={() => go(item.kind)}
                  className="group flex w-full items-center justify-between gap-3 py-2.5 text-left transition hover:bg-tint/40"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid size-8 flex-none place-items-center rounded-lg bg-tint text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon name={NAV[item.kind]?.icon ?? 'dash'} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[0.86rem] font-semibold text-ink">
                        {item.text}
                      </span>
                      <span className="block text-[0.76rem] text-mute">
                        {NAV[item.kind]?.label ?? item.kind} · {item.at}
                      </span>
                    </span>
                  </span>
                  <span className="flex-none text-[0.78rem] font-bold text-brand opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                    Open →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
