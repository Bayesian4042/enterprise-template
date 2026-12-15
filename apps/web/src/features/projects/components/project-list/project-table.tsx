import { DealRow } from '@/features/projects/components/project-list/deal-row';
import { ProjectGroup } from '@/features/projects/components/project-list/project-group';
import {
  groupProjects,
  syncNote,
  type ProjectGrouping,
} from '@/features/projects/components/project-list/project-list.utils';
import { ProjectRow } from '@/features/projects/components/project-list/project-row';
import type { Deal, ProjectSummary } from '@/features/projects/model/project';

const GRID =
  'grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 md:grid-cols-[20px_minmax(0,1fr)_188px_104px_80px_168px]';
const GRID_WITH_MARGIN =
  'grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 md:grid-cols-[20px_minmax(0,1fr)_188px_104px_80px_168px_56px]';

// The grouped table on its own, shared with the account page.
export function ProjectTable({
  projects,
  deals = [],
  grouping = 'stage',
  showAccount = true,
}: {
  projects: ProjectSummary[];
  deals?: Deal[];
  grouping?: ProjectGrouping;
  // Off inside an account, where every row would repeat the same name.
  showAccount?: boolean;
}) {
  const showMargin =
    projects.some((project) => project.marginBp !== null) ||
    deals.some((deal) => deal.marginBp !== null);
  const grid = showMargin ? GRID_WITH_MARGIN : GRID;
  const groups = groupProjects(projects, grouping);

  return (
    <div
      aria-label="Projects"
      role="table"
    >
      <div
        className={
          `border-border text-muted hidden h-8 border-b px-[29px] text-xs font-medium md:grid ${grid}`
        }
        role="row"
      >
        <span role="columnheader" />
        <span role="columnheader">Name</span>
        <span role="columnheader">Stage</span>
        <span role="columnheader">Health</span>
        <span role="columnheader">Team</span>
        <span role="columnheader">Next</span>
        {showMargin ? <span role="columnheader">Margin</span> : null}
      </div>
      <div className="py-2">
        {
          deals.length > 0 ? (
            <ProjectGroup
              count={deals.length}
              defaultOpen
              label="Coming soon"
              note={syncNote(deals)}
            >
              {
                deals.map((deal) => (
                  <DealRow
                    deal={deal}
                    grid={grid}
                    key={deal.id}
                    showMargin={showMargin}
                  />
                ))
              }
            </ProjectGroup>
          ) : null
        }
        {
          groups.map((group) => (
            <ProjectGroup
              count={group.projects.length}
              defaultOpen={group.defaultOpen}
              href={group.href}
              key={group.key}
              label={group.label}
            >
              {
                group.projects.map((project) => (
                  <ProjectRow
                    grid={grid}
                    key={project.id}
                    project={project}
                    showAccount={showAccount}
                    showMargin={showMargin}
                  />
                ))
              }
            </ProjectGroup>
          ))
        }
      </div>
    </div>
  );
}
