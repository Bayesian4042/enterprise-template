import Link from 'next/link';
import { HealthBadge } from '@/features/projects/components/health-badge';
import { MarginCell } from '@/features/projects/components/project-list/margin-cell';
import type { ProjectSummary } from '@/features/projects/model/project';
import { AvatarStack } from '@/shared/components/avatar';
import { ProjectMark } from '@/shared/components/project-mark';
import { StageDots } from '@/shared/components/stage-dots';
import { shortDate } from '@/shared/format';

export function ProjectRow({
  project,
  grid,
  showAccount,
  showMargin,
}: {
  project: ProjectSummary;
  grid: string;
  showAccount: boolean;
  showMargin: boolean;
}) {
  const {
    id,
    name,
    clientName,
    health,
    healthReason,
    stagePosition,
    team,
    next,
    marginBp,
    targetMarginBp,
  } = project;

  return (
    <Link
      className={
        `hover:bg-subtle h-[60px] px-3 first:rounded-t-[10px] last:rounded-b-[10px] ${grid}`
      }
      href={`/projects/${id}`}
      role="row"
    >
      <span role="cell">
        <ProjectMark
          id={id}
          name={name}
        />
      </span>
      <span
        className="grid min-w-0 gap-0.5 text-sm"
        role="cell"
      >
        <span className="truncate font-medium">{name}</span>
        <span className="text-muted truncate">
          {showAccount ? `${clientName} · ${healthReason}` : healthReason}
        </span>
      </span>
      <span
        className="hidden md:block"
        role="cell"
      >
        <StageDots
          index={stagePosition.index}
          label={stagePosition.label}
          total={stagePosition.total}
        />
      </span>
      <span role="cell">
        <HealthBadge health={health} />
      </span>
      <span
        className="hidden md:block"
        role="cell"
      >
        <AvatarStack
          items={
            team.map((person) => ({
              id: person.id,
              name: person.name,
              title: `${person.name} · ${person.roleLabel}`,
            }))
          }
          label="Team"
          max={2}
        />
      </span>
      <span
        className="hidden min-w-0 gap-0.5 text-sm md:grid"
        role="cell"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {
            next.kind === 'decision' ? (
              <span
                aria-hidden
                className="bg-primary size-1.5 shrink-0 rounded-full"
              />
            ) : null
          }
          <span className="truncate">{next.label}</span>
        </span>
        <span className="text-muted truncate text-xs">
          {
            next.kind === 'decision'
              ? 'Decision needed'
              : next.dueDate
                ? `Due ${shortDate(next.dueDate)}`
                : ''
          }
        </span>
      </span>
      {
        showMargin ? (
          <MarginCell
            marginBp={marginBp}
            targetMarginBp={targetMarginBp}
          />
        ) : null
      }
    </Link>
  );
}
