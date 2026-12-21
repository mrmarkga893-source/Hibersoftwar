'use client';

import {
  etb,
  pipelineBarData,
  plural,
  STAGES,
  sumAmount,
  TONE,
  invoiceStatus,
  type Tone,
} from '@/lib/portal';
import type { ViewKey, ViewProps } from '@/lib/types';
import { Icon } from '../Icon';

function Bar({ segments }: { segments: { tone: Tone; count: number }[] }) {
  return (
    <div className="bar">
      {segments.map((segment, index) => (
        <i
          key={index}
          className={segment.tone}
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
          <p className="m">{bar.summary}</p>
        </div>
      );
    });

  const hasBars =
    pipelineBars.length > 0 || allowed('prj') || allowed('pay');

  const dayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const activity = data.log
    .filter((item) => allowed(item.kind))
    .slice(0, 7);

  return (
    <>
      <h1>Good day, {user.name.split(' ')[0]}</h1>
      <p className="m">
        {dayLabel}. Signed in as {user.role}.
      </p>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Needs your attention</h3>
        {attention.length ? (
          attention.map((item) => (
            <button
              key={item.area + item.text}
              type="button"
              className={`at${item.urgent ? ' r' : ''}`}
              onClick={() => go(item.area)}
            >
              <Icon name={item.urgent ? 'triangle-alert' : 'bell'} />
              <span>{item.text}</span>
            </button>
          ))
        ) : (
          <p className="m">All caught up. Nothing is waiting.</p>
        )}
      </div>

      <div className="kp">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            className="card"
            onClick={() => go(kpi.area)}
          >
            <b className={kpi.small ? 's' : undefined}>{kpi.value}</b>
            {kpi.label}
          </button>
        ))}
      </div>

      <div className="two">
        {hasBars ? (
          <div className="card">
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
                <p className="m">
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
                <p className="m">Paid, pending and overdue</p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="card">
          <h3>Recent activity</h3>
          <ul className="ac">
            {activity.map((item, index) => (
              <li key={`${item.at}-${index}`}>
                {item.text}
                <small>{item.at}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
