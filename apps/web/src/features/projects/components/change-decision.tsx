import {
  DecisionActions,
  type DecisionHandlers,
} from '@/features/projects/components/decision-actions';
import { ImpactComparison } from '@/features/projects/components/impact-comparison';
import { CHANGE_STATES } from '@/features/projects/components/project-overview';
import type { Change, OptionKey } from '@/features/projects/model/project';
import { StatusBadge } from '@/shared/components/status-badge';
import { dateTime, hours } from '@/shared/format';

export function ChangeDecision({
  change,
  selected,
  onSelect,
  pending,
  error,
  handlers,
}: {
  change: Change;
  selected: OptionKey | null;
  onSelect: (option: OptionKey) => void;
  pending: boolean;
  error: string | null;
  handlers: DecisionHandlers;
}) {
  const {
    code,
    title,
    request,
    rationale,
    source,
    requester,
    estimator,
    extraHours,
    scopeClause,
    classification,
    comparison,
    project,
    state,
    viewer,
    events,
  } = change;
  const status = CHANGE_STATES[state];
  const selectable =
    viewer.canPropose && state !== 'approved' && state !== 'rejected';
  const settled = state === 'approved' || state === 'rejected';

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8">
      <header className="grid gap-2">
        <div className="text-muted flex flex-wrap items-center gap-3 text-sm">
          <span className="tabular">{code}</span>
          <StatusBadge
            label={status.label}
            tone={status.tone}
          />
        </div>
        <h1 className="text-figure font-semibold">{title}</h1>
        <p className="text-muted">
          Requested by {requester.name} · {source} · Estimated at{' '}
          {hours(extraHours)} by {estimator.name}
        </p>
      </header>

      {
        settled ? null : (
          <section className="bg-decision grid gap-2 rounded-[10px] p-6">
            <p className="text-primary text-xs font-medium">Recommendation</p>
            <p className="max-w-3xl text-lg font-semibold">
              {comparison.headline}
            </p>
            <p className="text-muted max-w-3xl">{comparison.consequence}</p>
          </section>
        )
      }

      <section
        aria-labelledby="why-change"
        className="grid gap-4 md:grid-cols-2"
      >
        <h2
          className="sr-only"
          id="why-change"
        >
          Why this is a change
        </h2>
        <div className="grid content-start gap-2">
          <p className="text-muted text-xs font-medium">
            What {project.clientName} asked for
          </p>
          <p>{request}</p>
          <p className="text-muted">{rationale}</p>
        </div>
        <div className="grid content-start gap-2">
          <p className="text-muted text-xs font-medium">
            What the signed scope says
          </p>
          <blockquote className="border-primary/40 border-l-2 pl-3">
            {scopeClause}
          </blockquote>
          <p className="text-muted">
            Classified as{' '}
            <span className="text-ink">{classification.toLowerCase()}</span>.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="options"
        className="grid gap-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="font-semibold"
            id="options"
          >
            Options
          </h2>
          <p className="text-muted text-xs">
            {
              selectable
                ? 'Select one to propose it. Nothing changes until it is approved.'
                : `Compared with baseline v${project.baselineVersion}`
            }
          </p>
        </div>
        <ImpactComparison
          comparison={comparison}
          onSelect={onSelect}
          selectable={selectable}
          selected={selected}
        />
        <details className="group rounded-lg text-sm">
          <summary className="text-primary cursor-pointer py-1 select-none">
            How this is calculated
          </summary>
          <div className="grid gap-4 pt-3 md:grid-cols-2">
            <ul className="text-muted grid list-disc gap-1 pl-5">
              {
                [
                  ...comparison.assumptions,
                  ...comparison.internalAssumptions,
                ].map((item) => (
                  <li key={item}>{item}</li>
                ))
              }
            </ul>
            {
              comparison.internalAssumptions.length > 0 ? (
                <ul className="text-muted grid gap-1">
                  <li>Cost = hours × cost rate</li>
                  <li>
                    Gross margin = (contract value − cost) ÷ contract value
                  </li>
                  <li>
                    Fee needed = cost ÷ (1 − target margin) − current contract
                    value
                  </li>
                  <li>
                    Finish moves by extra hours ÷ daily team capacity, in
                    working days
                  </li>
                </ul>
              ) : null
            }
          </div>
        </details>
      </section>

      <DecisionActions
        change={change}
        error={error}
        handlers={handlers}
        pending={pending}
        selected={selected}
      />

      {
        events.length > 0 ? (
          <section
            aria-labelledby="decision-log"
            className="grid gap-3"
          >
            <h2
              className="font-semibold"
              id="decision-log"
            >
              Decision log
            </h2>
            <ol className="border-border grid gap-3 border-l pl-4">
              {
                events.map((event) => (
                  <li
                    className="grid"
                    key={`${event.createdAt}-${event.action}`}
                  >
                    <span>
                      <span className="font-medium">{event.personName}</span>{' '}
                      {event.detail}
                    </span>
                    <span className="text-muted text-xs">
                      {dateTime(event.createdAt)} · proposal v
                      {event.proposalVersion}
                    </span>
                  </li>
                ))
              }
            </ol>
          </section>
        ) : null
      }
    </div>
  );
}
