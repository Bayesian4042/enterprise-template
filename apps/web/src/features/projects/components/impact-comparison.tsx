import { Check } from 'lucide-react';
import {
  type Change,
  type OptionKey,
  type Outcome,
  type Scenario,
} from '@/features/projects/model/project';
import {
  date,
  hours,
  percent,
  rupees,
  signedHours,
  signedPoints,
  signedRupees,
} from '@/shared/format';

interface Row {
  label: string;
  value: (outcome: Outcome) => { text: string; full?: string } | null;
  delta?: (
    outcome: Outcome,
    original: Outcome,
    scenario: Scenario,
  ) => string | null;
}

const money = (paise: number | null) =>
  paise === null
    ? null
    : { text: rupees(paise).short, full: rupees(paise).full };

const ROWS: Row[] = [
  {
    label: 'Finish',
    value: (outcome) => ({ text: date(outcome.finishDate) }),
    delta: (_outcome, _original, scenario) =>
      scenario.extraWorkingDays === 0
        ? 'No change'
        : `+${scenario.extraWorkingDays} working days`,
  },
  {
    label: 'Effort',
    value: (outcome) => ({ text: hours(outcome.hours) }),
    delta: (outcome, original) => signedHours(outcome.hours - original.hours),
  },
  {
    label: 'Contract value',
    value: (outcome) => money(outcome.contractPaise),
    delta: (outcome, original) =>
      signedRupees(outcome.contractPaise - original.contractPaise),
  },
  {
    label: 'Forecast cost',
    value: (outcome) => money(outcome.costPaise),
    delta: (outcome, original) =>
      outcome.costPaise === null || original.costPaise === null
        ? null
        : signedRupees(outcome.costPaise - original.costPaise),
  },
  {
    label: 'Gross profit',
    value: (outcome) => money(outcome.profitPaise),
    delta: (outcome, original) =>
      outcome.profitPaise === null || original.profitPaise === null
        ? null
        : signedRupees(outcome.profitPaise - original.profitPaise),
  },
  {
    label: 'Gross margin',
    value: (outcome) =>
      outcome.marginBp === null ? null : { text: percent(outcome.marginBp) },
    delta: (outcome, original) =>
      outcome.marginBp === null || original.marginBp === null
        ? null
        : signedPoints(outcome.marginBp - original.marginBp),
  },
];

export function ImpactComparison({
  comparison,
  selected,
  selectable,
  onSelect,
}: {
  comparison: Change['comparison'];
  selected: OptionKey | null;
  selectable: boolean;
  onSelect: (option: OptionKey) => void;
}) {
  const { original, scenarios, recommended } = comparison;
  const rows = ROWS.filter((row) => row.value(original) !== null);
  const columnClass = (key: OptionKey) =>
    key === selected ? 'bg-decision' : '';

  return (
    <div className="border-border overflow-x-auto rounded-[10px] border">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <caption className="sr-only">
          Options compared with the approved plan. Select one to propose it.
        </caption>
        <thead>
          <tr className="align-top">
            <th
              className="bg-surface text-muted sticky left-0 w-40 p-4 text-left text-xs font-normal"
              scope="col"
            >
              Measure
            </th>
            <th
              className="border-border w-[18%] border-l p-4 text-left font-normal"
              scope="col"
            >
              <span className="text-muted text-xs">Today</span>
              <span className="block font-semibold">Approved plan</span>
            </th>
            {
              scenarios.map((scenario) => (
                <th
                  className={
                    `border-border border-l p-4 text-left font-normal ${columnClass(scenario.key)}`
                  }
                  key={scenario.key}
                  scope="col"
                >
                  <OptionHeader
                    onSelect={onSelect}
                    recommended={scenario.key === recommended}
                    scenario={scenario}
                    selectable={selectable}
                    selected={scenario.key === selected}
                  />
                </th>
              ))
            }
          </tr>
        </thead>
        <tbody>
          {
            rows.map((row) => {
              const base = row.value(original);

              return (
                <tr
                  className="border-border border-t"
                  key={row.label}
                >
                  <th
                    className="bg-surface text-muted sticky left-0 px-4 py-3 text-left font-normal"
                    scope="row"
                  >
                    {row.label}
                  </th>
                  <td className="border-border tabular border-l px-4 py-3">
                    <Figure value={base} />
                  </td>
                  {
                    scenarios.map((scenario) => (
                      <td
                        className={
                          `border-border tabular border-l px-4 py-3 ${columnClass(scenario.key)} ${scenario.feasible ? '' : 'text-muted'}`
                        }
                        key={scenario.key}
                      >
                        {
                          scenario.feasible ? (
                            <>
                              <Figure value={row.value(scenario.outcome)} />
                              <Delta
                                text={
                                  row.delta?.(
                                    scenario.outcome,
                                    original,
                                    scenario,
                                  ) ?? null
                                }
                              />
                            </>
                          ) : (
                            <span aria-label="Not available">—</span>
                          )
                        }
                      </td>
                    ))
                  }
                </tr>
              );
            })
          }
          <tr className="border-border border-t align-top">
            <th
              className="bg-surface text-muted sticky left-0 px-4 py-3 text-left font-normal"
              scope="row"
            >
              Depends on
            </th>
            <td className="border-border text-muted border-l px-4 py-3">
              Signed terms
            </td>
            {
              scenarios.map((scenario) => (
                <td
                  className={
                    `border-border border-l px-4 py-3 ${columnClass(scenario.key)}`
                  }
                  key={scenario.key}
                >
                  <ul className="grid gap-1.5">
                    {
                      (scenario.feasible
                        ? scenario.conditions
                        : scenario.blockers
                      ).map((text) => (
                        <li
                          className={scenario.feasible ? '' : 'text-critical'}
                          key={text}
                        >
                          {text}
                        </li>
                      ))
                    }
                  </ul>
                </td>
              ))
            }
          </tr>
          <tr className="border-border border-t align-top">
            <th
              className="bg-surface text-muted sticky left-0 px-4 py-3 text-left font-normal"
              scope="row"
            >
              Who approves
            </th>
            <td className="border-border text-muted border-l px-4 py-3">
              Already approved
            </td>
            {
              scenarios.map((scenario) => (
                <td
                  className={
                    `border-border text-muted border-l px-4 py-3 ${columnClass(scenario.key)}`
                  }
                  key={scenario.key}
                >
                  {scenario.feasible ? scenario.approvers.join(', ') : '—'}
                </td>
              ))
            }
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function OptionHeader({
  scenario,
  recommended,
  selected,
  selectable,
  onSelect,
}: {
  scenario: Scenario;
  recommended: boolean;
  selected: boolean;
  selectable: boolean;
  onSelect: (option: OptionKey) => void;
}) {
  const { key, title, summary, feasible } = scenario;
  const label = (
    <span className="grid gap-1">
      <span className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{title}</span>
        {
          recommended ? (
            <span className="bg-primary rounded-full px-2 py-0.5 text-xs font-medium text-white">
              Recommended
            </span>
          ) : null
        }
      </span>
      <span className="text-muted text-xs">{summary}</span>
    </span>
  );

  if (!selectable || !feasible) {
    return (
      <span className="flex gap-2">
        {
          selected ? (
            <Check
              aria-label="Proposed"
              className="text-primary mt-0.5 size-4 shrink-0"
            />
          ) : null
        }
        {label}
      </span>
    );
  }

  return (
    <label className="flex cursor-pointer gap-3">
      <input
        checked={selected}
        className="mt-1 size-4 shrink-0 accent-[var(--color-primary)]"
        name="option"
        onChange={() => onSelect(key)}
        type="radio"
        value={key}
      />
      {label}
    </label>
  );
}

function Figure({ value }: { value: { text: string; full?: string } | null }) {
  if (!value) {
    return <span className="text-muted">—</span>;
  }

  return (
    <span
      className="block font-medium"
      title={value.full}
    >
      {value.text}
      {value.full ? <span className="sr-only"> ({value.full})</span> : null}
    </span>
  );
}

function Delta({ text }: { text: string | null }) {
  if (!text) {
    return null;
  }

  const tone = text === 'No change' ? 'text-muted' : 'text-ink/70';

  return <span className={`block text-xs ${tone}`}>{text}</span>;
}
