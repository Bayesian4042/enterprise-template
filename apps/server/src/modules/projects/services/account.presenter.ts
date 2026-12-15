import {
  accountProjects,
  clientPeople,
  commercialOf,
  deliveryPeople,
  responseDays,
  upcomingMilestones,
  waitingOnClient,
  type AccountRecord,
} from '@/modules/projects/domain/account.js';
import {
  seesFinancials,
  type Person,
} from '@/modules/projects/domain/person.js';
import {
  canSee,
  needsAttention,
  type PersonRef,
} from '@/modules/projects/domain/project.js';
import type { Workspace } from '@/modules/projects/domain/team.js';
import type {
  AccountDto,
  AccountSummaryDto,
} from '@/modules/projects/services/dto/project.dto.js';
import { toSummaryDto } from '@/modules/projects/services/project.presenter.js';

// Internal people see every account; client-side people only their own.
export function visibleAccounts(workspace: Workspace): AccountRecord[] {
  const { viewer, accounts } = workspace;

  return viewer.side === 'internal'
    ? accounts
    : accounts.filter((account) => account.id === viewer.clientId);
}

export function toAccountSummary(
  workspace: Workspace,
  account: AccountRecord,
): AccountSummaryDto {
  return summaryOf(workspace, account);
}

function summaryOf(workspace: Workspace, account: AccountRecord) {
  const { viewer, people } = workspace;
  const projects = accountProjects(account, workspace.projects).filter((
    project,
  ) => canSee(viewer, project));
  const internal = seesFinancials(viewer);
  const commercial = commercialOf(projects);
  const owner = people.find((person) => person.id === account.ownerId);

  return {
    id: account.id,
    name: account.name,
    owner: owner ? refOf(owner) : null,
    activeProjects: projects.length,
    needAttention: projects.filter(needsAttention).length,
    waitingOnClient: waitingOnClient(projects, clientPeople(account, people))
      .length,
    marginBp: internal && projects.length > 0 ? commercial.marginBp : null,
    targetMarginBp:
      internal && projects.length > 0 ? commercial.targetMarginBp : null,
    clientView: viewer.side === 'client',
  };
}

export function toAccountDto(
  workspace: Workspace,
  account: AccountRecord,
): AccountDto {
  const { viewer, people } = workspace;
  const projects = accountProjects(account, workspace.projects).filter((
    project,
  ) => canSee(viewer, project));
  const clients = clientPeople(account, people);
  const internal = seesFinancials(viewer);
  const commercial = commercialOf(projects);

  return {
    ...summaryOf(workspace, account),
    since: account.createdAt.toISOString().slice(0, 10),
    clients: clients.map(refOf),
    delivery: deliveryPeople(projects, people),
    waiting: waitingOnClient(projects, clients).map((item) => ({
      ...item,
      since: item.since?.toISOString() ?? null,
    })),
    responseDays: responseDays(projects),
    upcoming: upcomingMilestones(projects).map(({
      id,
      title,
      dueDate,
      owner,
      projectId,
      projectName,
    }) => ({
      id,
      title,
      dueDate,
      owner,
      projectId,
      projectName,
    })),
    projects: projects.map((project) => toSummaryDto(project, viewer)),
    commercial:
      internal && projects.length > 0
        ? {
            soldPaise: commercial.soldPaise,
            contractPaise: commercial.contractPaise,
            marginBp: commercial.marginBp,
            targetMarginBp: commercial.targetMarginBp,
            approvedChangePaise: commercial.approvedChangePaise,
          }
        : null,
  };
}

function refOf(person: Person): PersonRef {
  return {
    id: person.id,
    name: person.name,
    role: person.role.key,
    roleLabel: person.role.label,
  };
}
