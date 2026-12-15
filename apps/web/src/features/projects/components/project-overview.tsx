import { ArrowRight, Check, Circle, CircleDot, Flag } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { HealthBadge } from '@/features/projects/components/health-badge';
import {
  type ChangeState,
  type Gate,
  type Milestone,
  type Project,
  type WorkPackage,
} from '@/features/projects/model/project';
import { LinkButton } from '@/shared/components/button';
import { ProjectMark } from '@/shared/components/project-mark';
import { StatusBadge, type Tone } from '@/shared/components/status-badge';
import {
  count,
  date,
  dateTime,
  hours,
  percent,
  rupees,
  shortDate,
} from '@/shared/format';

export const CHANGE_STATES: Record<ChangeState, { tone: Tone; label: string }> =
  {
    open: { tone: 'primary', label: 'Needs a decision' },
    proposed: { tone: 'primary', label: 'Proposal saved' },
    in_approval: { tone: 'caution', label: 'Waiting for approval' },
    approved: { tone: 'positive', label: 'Approved' },
    rejected: { tone: 'neutral', label: 'Rejected' },
  };

export function ProjectOverview({ project }: { project: Project }) {
  const {
    id,
    name,
    clientName,
    stage,
    lead,
    baseline,
    health,
    gates,
    milestones,
    workPackages,
  } = project;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="mx-auto grid w-full max-w-[680px] content-start gap-8 px-4 py-10">
        <header className="grid justify-items-center gap-2 text-center">
          <ProjectMark
            id={id}
            name={name}
            size="lg"
          />
          <h1 className="mt-2 text-[28px] leading-9 font-semibold">{name}</h1>
          <p className="text-muted">{clientName}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-muted mr-1 text-xs font-medium tracking-wider uppercase">
              Properties
            </span>
            <Pill>
              <HealthBadge health={health} />
            </Pill>
            <Pill>{stage}</Pill>
            <Pill>{lead.name}</Pill>
            <Pill>Finish: {date(baseline.finishDate)}</Pill>
          </div>
        </header>

        <NextStepPanel project={project} />

        {
          gates.map((gate) => (
            <GatePanel
              gate={gate}
              key={gate.id}
            />
          ))
        }

        <Section title="Milestones">
          <MilestoneList milestones={milestones} />
        </Section>

        <ScopePanel packages={workPackages} />
      </div>

      <PropertiesPanel project={project} />
    </div>
  );
}

export function ProjectChanges({ project }: { project: Project }) {
  const { id, changes } = project;

  return (
    <div className="mx-auto grid w-full max-w-[880px] gap-3 px-4 py-8">
      {
        changes.length === 0 ? (
          <p className="text-muted py-16 text-center">
            No change requests yet.
          </p>
        ) : (
          <div className="border-border divide-border divide-y rounded-[10px] border">
            {
              changes.map((change) => {
                const state = CHANGE_STATES[change.state];

                return (
                  <Link
                    className="hover:bg-subtle flex items-center justify-between gap-4 px-3 py-3 first:rounded-t-[10px] last:rounded-b-[10px]"
                    href={`/projects/${id}/changes/${change.id}`}
                    key={change.id}
                  >
                    <span className="min-w-0">
                      <span className="text-muted tabular mr-2">
                        {change.code}
                      </span>
                      <span className="font-medium">{change.title}</span>
                    </span>
                    <StatusBadge
                      label={state.label}
                      tone={state.tone}
                    />
                  </Link>
                );
              })
            }
          </div>
        )
      }
    </div>
  );
}

function PropertiesPanel({ project }: { project: Project }) {
  const {
    clientName,
    stage,
    lead,
    baseline,
    health,
    healthReason,
    milestones,
    workPackages,
    progressPercent,
  } = project;
  const contract = rupees(baseline.contractPaise);
  const planned = workPackages
    .filter((item) => item.phase === 1)
    .reduce((sum, item) => sum + item.hours, 0);
  const spent = workPackages
    .filter((item) => item.phase === 1)
    .reduce((sum, item) => sum + item.hoursSpent, 0);
  const rows: { label: string; value: ReactNode }[] = [
    { label: 'Client', value: clientName },
    { label: 'Stage', value: stage },
    { label: 'Health', value: <HealthBadge health={health} /> },
    { label: 'Lead', value: lead.name },
    { label: 'Baseline', value: `v${baseline.version}` },
    { label: 'Finish', value: date(baseline.finishDate) },
    { label: 'Effort', value: hours(baseline.hours) },
    {
      label: 'Contract',
      value: (
        <span title={contract.full}>
          {contract.short}
          <span className="sr-only"> ({contract.full})</span>
        </span>
      ),
    },
    ...(baseline.marginBp === null
      ? []
      : [{ label: 'Margin', value: percent(baseline.marginBp) }]),
  ];

  return (
    <aside
      aria-label="Project properties"
      className="border-border grid content-start gap-6 border-t p-4 lg:sticky lg:top-[53px] lg:max-h-[calc(100vh-53px)] lg:overflow-y-auto lg:border-t-0 lg:border-l"
    >
      <PanelSection title="Properties">
        <dl className="grid gap-1">
          {
            rows.map((row) => (
              <div
                className="grid min-h-8 grid-cols-[88px_1fr] items-center gap-2"
                key={row.label}
              >
                <dt className="text-muted">{row.label}</dt>
                <dd className="tabular truncate">{row.value}</dd>
              </div>
            ))
          }
        </dl>
        <p className="text-muted mt-1 text-xs">
          {healthReason}. {baseline.reason}.
        </p>
      </PanelSection>

      <PanelSection title="Milestones">
        <ul className="grid gap-1">
          {
            milestones.map((milestone) => (
              <li
                className="flex min-h-8 items-center justify-between gap-3 px-1"
                key={milestone.id}
              >
                <span className="truncate">{milestone.title}</span>
                <span className="text-muted tabular shrink-0">
                  {shortDate(milestone.dueDate)}
                </span>
              </li>
            ))
          }
        </ul>
      </PanelSection>

      <PanelSection title="Progress">
        <div className="grid grid-cols-2 gap-3">
          <Tile
            label="Planned"
            value={hours(planned)}
          />
          <Tile
            label={`Spent · ${progressPercent}%`}
            muted
            value={hours(spent)}
          />
        </div>
      </PanelSection>
    </aside>
  );
}

function NextStepPanel({ project }: { project: Project }) {
  const { next, id } = project;

  if (next.kind === 'decision' && next.changeId) {
    return (
      <section
        aria-labelledby="next-step"
        className="bg-decision grid gap-3 rounded-[10px] p-5"
      >
        <p
          className="text-primary text-xs font-medium"
          id="next-step"
        >
          Decision needed
        </p>
        <p className="text-lg font-semibold">{next.headline}</p>
        <p className="text-muted">{next.consequence}</p>
        <div className="mt-1">
          <LinkButton
            href={`/projects/${id}/changes/${next.changeId}`}
            variant="primary"
          >
            Compare options
            <ArrowRight aria-hidden />
          </LinkButton>
        </div>
      </section>
    );
  }

  if (next.milestone) {
    const { title, owner, dueDate, evidence } = next.milestone;

    return (
      <section
        aria-labelledby="next-step"
        className="border-border grid gap-1.5 rounded-[10px] border p-5"
      >
        <p
          className="text-muted text-xs font-medium"
          id="next-step"
        >
          No decision needed · Next milestone
        </p>
        <p className="flex items-center gap-2 font-semibold">
          <Flag
            aria-hidden
            className="text-primary size-4"
          />
          {title}
        </p>
        <p className="text-muted">
          {owner.name} owns it, due {date(dueDate)}. Evidence needed: {evidence}
          .
        </p>
      </section>
    );
  }

  return (
    <section className="border-border text-muted rounded-[10px] border p-5">
      Nothing needs a decision, and no milestone is open.
    </section>
  );
}

function GatePanel({ gate }: { gate: Gate }) {
  const {
    name,
    unit,
    total,
    passed,
    sourceVersion,
    syncedAt,
    owner,
    exceptions,
  } = gate;
  const open = total - passed;
  const rate = ((passed / total) * 100).toFixed(2);
  const ready = open === 0;

  return (
    <Section
      aside={
        <span className="text-muted text-xs">
          {sourceVersion} · synced {dateTime(syncedAt)} · {owner.name}
        </span>
      }
      title={name}
    >
      <div className="border-border grid gap-4 rounded-[10px] border p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-figure tabular font-semibold">
              {count(passed)}
              <span className="text-muted"> of {count(total)}</span>
            </p>
            <p className="text-muted">{rate}% ready</p>
          </div>
          {
            ready ? (
              <StatusBadge
                label="Ready for release"
                tone="positive"
              />
            ) : (
              <StatusBadge
                label={`${count(open)} ${unit} block full release`}
                tone="critical"
              />
            )
          }
        </div>

        <div
          aria-hidden
          className="bg-critical-soft flex h-1.5 overflow-hidden rounded-full"
        >
          <span
            className="bg-positive"
            style={{ width: `${(passed / total) * 100}%` }}
          />
        </div>

        {
          exceptions.length > 0 ? (
            <div className="border-border divide-border divide-y rounded-lg border">
              {
                exceptions.map((item) => (
                  <div
                    className="grid grid-cols-[1fr_auto_56px] items-center gap-4 px-3 py-2"
                    key={item.label}
                  >
                    <span>{item.label}</span>
                    <span className="text-muted">{item.owner.name}</span>
                    <span className="tabular text-right font-medium">
                      {count(item.count)}
                    </span>
                  </div>
                ))
              }
            </div>
          ) : null
        }

        {
          ready ? null : (
            <p className="text-muted text-xs">
              Full release needs every record valid, acceptance sign-off and no
              critical blocker. Approving a change never clears this gate.
            </p>
          )
        }
      </div>
    </Section>
  );
}

function MilestoneList({ milestones }: { milestones: Milestone[] }) {
  if (milestones.length === 0) {
    return <p className="text-muted">No milestones yet.</p>;
  }

  return (
    <ul className="grid gap-2">
      {
        milestones.map((milestone) => (
          <li
            className="border-border flex items-center justify-between gap-4 rounded-[10px] border px-3 py-2.5"
            key={milestone.id}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              {
                milestone.done ? (
                  <Check
                    aria-label="Done"
                    className="text-positive size-4 shrink-0"
                  />
                ) : (
                  <Circle
                    aria-label="Open"
                    className="text-muted size-4 shrink-0"
                  />
                )
              }
              <span className="truncate">{milestone.title}</span>
              <span className="text-muted hidden truncate sm:inline">
                · {milestone.owner.name}
              </span>
            </span>
            <span className="text-muted tabular shrink-0">
              {date(milestone.dueDate)}
            </span>
          </li>
        ))
      }
    </ul>
  );
}

const PACKAGE_STATUS: Record<
  WorkPackage['status'],
  { label: string; icon: typeof Check; className: string }
> = {
  done: { label: 'Done', icon: Check, className: 'text-positive' },
  in_progress: {
    label: 'In progress',
    icon: CircleDot,
    className: 'text-caution',
  },
  not_started: { label: 'Not started', icon: Circle, className: 'text-muted' },
};

function ScopePanel({ packages }: { packages: WorkPackage[] }) {
  const phases = [...new Set(packages.map((item) => item.phase))].sort();

  return (
    <Section title="Scope">
      <div className="grid gap-4">
        {
          phases.map((phase) => (
            <div
              className="grid gap-2"
              key={phase}
            >
              <p className="text-muted text-xs font-medium">
                Phase {phase}
                {phase > 1 ? ' · not in the current plan' : ''}
              </p>
              <div className="border-border divide-border divide-y rounded-[10px] border">
                {
                  packages
                    .filter((item) => item.phase === phase)
                    .map((item) => {
                      const status = PACKAGE_STATUS[item.status];
                      const Icon = status.icon;

                      return (
                        <div
                          className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 sm:grid-cols-[52px_minmax(0,1fr)_120px_64px_110px]"
                          key={item.id}
                        >
                          <span className="text-muted tabular">
                            {item.code}
                          </span>
                          <span className="truncate">
                            {item.title}
                            {
                              item.optional ? (
                                <span className="text-muted ml-2 text-xs">
                                  Optional
                                </span>
                              ) : null
                            }
                          </span>
                          <span className="text-muted hidden truncate sm:block">
                            {item.owner?.name ?? 'Unassigned'}
                          </span>
                          <span className="tabular hidden text-right sm:block">
                            {count(item.hours)} h
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Icon
                              aria-hidden
                              className={`size-3.5 ${status.className}`}
                            />
                            {status.label}
                          </span>
                        </div>
                      );
                    })
                }
              </div>
            </div>
          ))
        }
      </div>
    </Section>
  );
}

function Section({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid content-start gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function PanelSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-2">
      <h2 className="text-muted text-xs font-medium tracking-wider uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="border-border inline-flex min-h-7 items-center rounded-full border px-2.5 text-sm">
      {children}
    </span>
  );
}

function Tile({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div
      className={
        `border-border grid gap-1 rounded-[10px] border p-3 ${muted ? 'bg-subtle' : ''}`
      }
    >
      <span className="text-muted text-xs">{label}</span>
      <span className="tabular text-lg font-semibold">{value}</span>
    </div>
  );
}
