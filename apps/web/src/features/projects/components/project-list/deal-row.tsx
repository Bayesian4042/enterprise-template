import { MarginCell } from '@/features/projects/components/project-list/margin-cell';
import type { Deal } from '@/features/projects/model/project';
import { AvatarStack } from '@/shared/components/avatar';
import { StageDots } from '@/shared/components/stage-dots';
import { hours, shortDate } from '@/shared/format';

export function DealRow({
  deal,
  grid,
  showMargin,
}: {
  deal: Deal;
  grid: string;
  showMargin: boolean;
}) {
  return (
    <div
      className={`h-15 px-3 ${grid}`}
      role="row"
    >
      <span role="cell">
        <span
          aria-hidden
          className="border-muted/50 block size-5 rounded-lg border border-dashed"
        />
      </span>
      <span
        className="grid min-w-0 gap-0.5 text-sm"
        role="cell"
      >
        <span className="text-ink/80 truncate font-medium">{deal.name}</span>
        <span className="text-muted truncate">
          {deal.clientName} · {deal.note}
        </span>
      </span>
      <span
        className="hidden md:block"
        role="cell"
      >
        <StageDots
          index={deal.stagePosition.index}
          label={deal.stagePosition.label}
          muted
          total={deal.stagePosition.total}
        />
      </span>
      <span
        className="text-muted text-sm"
        role="cell"
      >
        Not signed
      </span>
      <span
        className="hidden md:block"
        role="cell"
      >
        <AvatarStack
          items={
            [
              {
                id: deal.solutionLead,
                name: deal.solutionLead,
                title: `${deal.solutionLead} · Solution`,
              },
            ]
          }
          label="Solution team"
        />
      </span>
      <span
        className="hidden min-w-0 gap-0.5 text-sm md:grid"
        role="cell"
      >
        <span className="truncate">
          Signs ~{shortDate(deal.expectedSignDate)}
        </span>
        <span className="text-muted truncate text-xs">
          {hours(deal.estimateHours)} estimate
        </span>
      </span>
      {
        showMargin ? (
          <MarginCell
            estimate
            marginBp={deal.marginBp}
            targetMarginBp={deal.targetMarginBp}
          />
        ) : null
      }
    </div>
  );
}
