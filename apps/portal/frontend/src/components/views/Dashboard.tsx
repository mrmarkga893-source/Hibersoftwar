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

  const kpiSeed: {
    area: ViewKey;
    label: string;
    value: string;
    small?: boolean;
  }[] = [
    {
      area: 'pay',
      label: 'Collected',
      value: etb(sumAmount(paid)),
      small: true,
    },
    {
      area: 'pay',
      label: 'Still to collect',
      value: etb(sumAmount(data.invoices.filter((invoice) => !invoice.paid))),
      small: true,
    },
    {
      area: 'prj',
      label: 'Projects in progress',
      value: String(
        data.projects.filter((project) => project.stage !== 'Delivered').length,
      ),
    },
    {
      area: 'req',
      label: 'Open requests',
      value: String(openRequests.length),
    },
    {
      area: 'stu',
      label: 'New students and interns',
      value: String(
        data.pipelines.stu.entries.filter((entry) => entry.status === 'New')
          .length,
      ),
    },
    {
      area: 'app',
      label: 'New applications',
      value: String(
        data.pipelines.app.entries.filter((entry) => entry.status === 'New')
          .length,
      ),
    },
    { area: 'cus', label: 'Customers', value: String(data.customers.length) },
    { area: 'team', label: 'Team members', value: String(data.team.length) },
    {
      area: 'site',
      label: 'Live images',
      value: String(data.media.filter((item) => item.live).length),
    },
  ];
  const kpis = kpiSeed.filter((kpi) => allowed(kpi.area));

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

  return (
    <>
      <h1 className="font-display text-[1.7rem] font-bold">
        Good day, {user.name.split(' ')[0]}
      </h1>
      <p className="text-mute">
        {dayLabel}. Signed in as {user.role}.
      </p>

      <div className={`${cardClass} mt-4`}>
        <h3 className="flex items-center gap-2">
          Needs your attention
          {attention.length ? (
            <span className={badgeClass(attention.some((item) => item.urgent) ? 'x' : 'w')}>
              {attention.length}
            </span>
          ) : null}
        </h3>
        {attention.length ? (
          <div className="mt-2 divide-y divide-line">
            {attention.map((item) => (
              <button
                key={item.area + item.text}
                type="button"
                className="group flex w-full items-center gap-[0.8rem] rounded-lg px-2 py-[0.75rem] text-left transition-colors hover:bg-tint"
                onClick={() => go(item.area)}
              >
                <span
                  className={`grid size-9 flex-none place-items-center rounded-[10px] ${
                    item.urgent
                      ? 'bg-danger-bg text-danger'
                      : 'bg-tint text-brand'
                  }`}
                >
                  <Icon name={item.urgent ? 'triangle-alert' : 'bell'} />
                </span>
                <span className="min-w-0 flex-1">{item.text}</span>
                <span className="flex-none text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-brand">
                  <Icon name="arrow-right" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-1 flex items-center gap-2 text-mute">
            <span className="grid size-7 place-items-center rounded-full bg-ok-bg text-ok-ink">
              <Icon name="check" />
            </span>
            All caught up. Nothing is waiting.
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-[0.8rem]">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            className="group flex items-start justify-between gap-3 rounded-[14px] border border-line bg-white p-[1.1rem] text-left text-mute transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_10px_24px_#2f5bff24]"
            onClick={() => go(kpi.area)}
          >
            <span className="min-w-0">
              <b
                className={`block font-display font-extrabold leading-[1.1] text-ink ${
                  kpi.small ? 'text-[1.45rem]' : 'text-[2.1rem]'
                }`}
              >
                {kpi.value}
              </b>
              <span className="text-[0.86rem]">{kpi.label}</span>
            </span>
            <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-tint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
              <Icon name={NAV[kpi.area].icon} />
            </span>
          </button>
        ))}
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
          <h3>Recent activity</h3>
          <ul className="list-none">
            {activity.map((item, index) => (
              <li
                key={`${item.at}-${index}`}
                className="flex gap-3 border-b border-line py-[0.6rem] last:border-0"
              >
                <span className="mt-[0.45rem] size-2 flex-none rounded-full bg-brand" />
                <span className="min-w-0">
                  {item.text}
                  <small>{item.at}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
