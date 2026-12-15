'use client';

import { useState } from 'react';
import { ProjectListEmpty } from '@/features/projects/components/project-list/project-list-empty';
import {
  comingSoonDeals,
  portfolioSummary,
  visibleProjects,
  type ProjectGrouping,
  type ProjectView,
} from '@/features/projects/components/project-list/project-list.utils';
import { ProjectTable } from '@/features/projects/components/project-list/project-table';
import { ProjectToolbar } from '@/features/projects/components/project-list/project-toolbar';
import type { Deal, ProjectSummary } from '@/features/projects/model/project';

export type {
  ProjectGrouping,
  ProjectView,
} from '@/features/projects/components/project-list/project-list.utils';

export function ProjectList({
  projects,
  deals,
  view,
  grouping,
  onGroupingChange,
}: {
  projects: ProjectSummary[];
  deals: Deal[];
  view: ProjectView;
  grouping: ProjectGrouping;
  onGroupingChange: (grouping: ProjectGrouping) => void;
}) {
  const [query, setQuery] = useState('');
  const shown = visibleProjects(projects, view, query);
  const upcoming = comingSoonDeals(deals, view, query);
  const isEmpty = shown.length === 0 && upcoming.length === 0;

  return (
    <div>
      <ProjectToolbar
        grouping={grouping}
        onGroupingChange={onGroupingChange}
        onQueryChange={setQuery}
        query={query}
        summary={portfolioSummary(projects, deals)}
        view={view}
      />

      {
        isEmpty ? (
          <ProjectListEmpty
            grouping={grouping}
            onClearSearch={() => setQuery('')}
            query={query}
            view={view}
          />
        ) : (
          <ProjectTable
            deals={upcoming}
            grouping={grouping}
            projects={shown}
          />
        )
      }
    </div>
  );
}
