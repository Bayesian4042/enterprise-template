import type {
  Deal,
  Health,
  ProjectSummary,
} from '@/features/projects/model/project';

export type ProjectView = 'all' | 'mine' | 'attention';
export type ProjectGrouping = 'stage' | 'lead' | 'account' | 'health';

export interface ProjectGroup {
  key: string;
  label: string;
  href?: string;
  projects: ProjectSummary[];
  defaultOpen: boolean;
}

const HEALTH_ORDER: Record<Health, number> = {
  blocked: 0,
  at_risk: 1,
  no_update: 2,
  on_track: 3,
};

const HEALTH_LABEL: Record<Health, string> = {
  blocked: 'Blocked',
  at_risk: 'At risk',
  no_update: 'No update',
  on_track: 'On track',
};

export function groupProjects(
  projects: ProjectSummary[],
  grouping: ProjectGrouping,
): ProjectGroup[] {
  const groups = new Map<string, ProjectGroup & { order: number }>();

  for (const project of projects) {
    const { key, label, order, href } = groupOf(project, grouping);
    const group = groups.get(key) ?? {
      key,
      label,
      order,
      href,
      projects: [],
      defaultOpen: key !== 'closure',
    };

    group.projects.push(project);
    groups.set(key, group);
  }

  return [...groups.values()]
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
    .map((group) => ({
      ...group,
      projects: [...group.projects].sort(byAttention),
    }));
}

function groupOf(project: ProjectSummary, grouping: ProjectGrouping) {
  if (grouping === 'lead') {
    return { key: project.lead.id, label: project.lead.name, order: 0 };
  }

  if (grouping === 'account') {
    return {
      key: project.accountId,
      label: project.clientName,
      order: 0,
      href: `/accounts/${project.accountId}`,
    };
  }

  if (grouping === 'health') {
    return {
      key: project.health,
      label: HEALTH_LABEL[project.health],
      order: HEALTH_ORDER[project.health],
    };
  }

  const { key, label, index } = project.stagePosition;

  return { key, label, order: index === 0 ? 99 : index };
}

function needsAttention(project: ProjectSummary): boolean {
  return (
    project.health === 'blocked' ||
    project.health === 'at_risk' ||
    project.next.kind === 'decision'
  );
}

function byAttention(a: ProjectSummary, b: ProjectSummary): number {
  return (
    HEALTH_ORDER[a.health] - HEALTH_ORDER[b.health] ||
    a.name.localeCompare(b.name)
  );
}

function projectWords(project: ProjectSummary): string[] {
  return [
    project.name,
    project.code,
    project.clientName,
    project.stagePosition.label,
    ...project.team.map((person) => person.name),
  ];
}

function dealWords(deal: Deal): string[] {
  return [deal.name, deal.clientName, deal.solutionLead];
}

function matches(query: string, words: string[]): boolean {
  const needle = query.trim().toLowerCase();

  return !needle || words.some((word) => word.toLowerCase().includes(needle));
}

export function hrefFor(view: ProjectView, grouping: ProjectGrouping): string {
  const query = new URLSearchParams();

  if (view !== 'all') {
    query.set('show', view);
  }

  if (grouping !== 'stage') {
    query.set('group', grouping);
  }

  return query.size ? `/projects?${query}` : '/projects';
}

export function syncNote(deals: Deal[]): string {
  const latest = Math.max(...deals.map((deal) => Date.parse(deal.syncedAt)));
  const minutes = Math.max(0, Math.round((Date.now() - latest) / 60_000));
  const ago = minutes < 1 ? 'just now' : `${minutes} min ago`;

  return `${deals[0]?.source ?? 'Pre-sales'} · synced ${ago}`;
}

const IN_VIEW: Record<ProjectView, (project: ProjectSummary) => boolean> = {
  all: () => true,
  mine: (project) => project.mine,
  attention: needsAttention,
};

export const EMPTY_STATE: Record<ProjectView, { title: string; hint: string }> =
  {
    all: {
      title: 'No projects yet',
      hint: 'Projects appear here once a deal is handed over.',
    },
    mine: {
      title: 'You are not on a project yet',
      hint: 'Projects where you lead or own work appear here.',
    },
    attention: {
      title: 'Nothing needs attention',
      hint: 'Blocked, at-risk and waiting projects appear here.',
    },
  };

export function visibleProjects(
  projects: ProjectSummary[],
  view: ProjectView,
  query: string,
): ProjectSummary[] {
  return projects.filter(
    (project) =>
      IN_VIEW[view](project) && matches(query, projectWords(project)),
  );
}

export function comingSoonDeals(
  deals: Deal[],
  view: ProjectView,
  query: string,
): Deal[] {
  if (view !== 'all') return [];

  return deals.filter((deal) => matches(query, dealWords(deal)));
}

export function portfolioSummary(
  projects: ProjectSummary[],
  deals: Deal[],
): string {
  const attention = projects.filter(needsAttention).length;

  return [
    `${projects.length} active`,
    attention > 0
      ? `${attention} ${attention === 1 ? 'needs' : 'need'} attention`
      : null,
    deals.length > 0 ? `${deals.length} coming soon` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
