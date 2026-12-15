import { Injectable } from '@nestjs/common';
import { Prisma } from '@repo/database';
import {
  ChangeRequest,
  type ApprovalStep,
  type ChangeState,
  type Verdict,
} from '@/modules/projects/domain/change-request.entity.js';
import {
  isCapability,
  type Person,
  type Role,
  type Side,
} from '@/modules/projects/domain/person.js';
import type {
  PersonRef,
  ProjectSnapshot,
} from '@/modules/projects/domain/project.js';
import type {
  CandidatePackage,
  Comparison,
  OptionKey,
} from '@/modules/projects/domain/scenarios.js';
import type { Workspace } from '@/modules/projects/domain/team.js';
import { toIsoDate } from '@/modules/projects/domain/working-calendar.js';
import { StaleProposalError } from '@/modules/projects/exception/change-rule.exception.js';
import type {
  ChangeDetail,
  ChangeUpdate,
  ProjectRepositoryPort,
} from '@/modules/projects/ports/project.repository.port.js';
import { PrismaService } from '@/shared/database/prisma.service.js';

const PROJECT_INCLUDE = {
  client: true,
  baselines: true,
  workPackages: { orderBy: { code: 'asc' } },
  milestones: { orderBy: { dueDate: 'asc' } },
  gates: { include: { exceptions: true } },
  changes: {
    orderBy: { createdAt: 'desc' },
    include: {
      approvals: { where: { step: 'client' } },
      events: { where: { action: 'submitted' } },
    },
  },
} satisfies Prisma.ProjectInclude;

type ProjectRow = Prisma.ProjectGetPayload<{ include: typeof PROJECT_INCLUDE }>;

type PersonRow = {
  id: string;
  name: string;
  role: string;
  side: string;
  clientId: string | null;
  workspaceId: string;
  createdAt: Date;
};

type RoleRow = {
  workspaceId: string;
  key: string;
  label: string;
  side: string;
  capabilities: string[];
};

const UNKNOWN_PERSON: PersonRef = {
  id: '',
  name: 'Unassigned',
  role: '',
  roleLabel: '',
};

// People and roles for a set of workspaces, resolved once per request.
class Directory {
  private readonly roles = new Map<string, Role[]>();

  constructor(
    readonly people: Map<string, PersonRow>,
    roleRows: RoleRow[],
  ) {
    for (const row of roleRows) {
      this.roles.set(row.workspaceId, [
        ...(this.roles.get(row.workspaceId) ?? []),
        {
          key: row.key,
          label: row.label,
          side: row.side as Side,
          capabilities: row.capabilities.filter(isCapability),
        },
      ]);
    }
  }

  rolesOf(workspaceId: string): Role[] {
    return this.roles.get(workspaceId) ?? [];
  }

  person(row: PersonRow): Person {
    const role = this.rolesOf(row.workspaceId).find(
      (item) => item.key === row.role,
    ) ?? {
      key: row.role,
      label: row.role,
      side: row.side as Side,
      capabilities: [],
    };

    return {
      id: row.id,
      name: row.name,
      side: row.side as Side,
      role,
      clientId: row.clientId,
    };
  }

  ref(id: string | null): PersonRef {
    const row = id ? this.people.get(id) : undefined;

    if (!row) {
      return UNKNOWN_PERSON;
    }

    const { role } = this.person(row);

    return {
      id: row.id,
      name: row.name,
      role: role.key,
      roleLabel: role.label,
    };
  }
}

@Injectable()
export class ProjectRepository implements ProjectRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findViewer(userId: string, projectId: string): Promise<Person | null> {
    const project = await this.prisma.client.project.findUnique({
      where: { id: projectId },
      select: { workspaceId: true },
    });

    if (!project) {
      return null;
    }

    const [person, directory] = await Promise.all([
      this.prisma.client.person.findUnique({
        where: {
          workspaceId_userId: { workspaceId: project.workspaceId, userId },
        },
      }),
      this.directoryOf([project.workspaceId]),
    ]);

    return person ? directory.person(person) : null;
  }

  async findAllForUser(userId: string) {
    const memberships = await this.prisma.client.person.findMany({
      where: { userId },
    });
    const workspaceIds = memberships.map((person) => person.workspaceId);
    const [rows, directory] = await Promise.all([
      this.prisma.client.project.findMany({
        where: { workspaceId: { in: workspaceIds } },
        include: PROJECT_INCLUDE,
        orderBy: { createdAt: 'asc' },
      }),
      this.directoryOf(workspaceIds),
    ]);

    return rows.map((row) => {
      const viewer = memberships.find(
        (person) => person.workspaceId === row.workspaceId,
      )!;

      return {
        viewer: directory.person(viewer),
        project: toSnapshot(row, directory),
      };
    });
  }

  async findWorkspacesForUser(userId: string): Promise<Workspace[]> {
    const memberships = await this.prisma.client.person.findMany({
      where: { userId },
    });
    const workspaceIds = memberships.map((person) => person.workspaceId);
    const [rows, directory, accounts] = await Promise.all([
      this.prisma.client.project.findMany({
        where: { workspaceId: { in: workspaceIds } },
        include: PROJECT_INCLUDE,
        orderBy: { createdAt: 'asc' },
      }),
      this.directoryOf(workspaceIds),
      this.prisma.client.client.findMany({
        where: { workspaceId: { in: workspaceIds } },
        orderBy: { name: 'asc' },
      }),
    ]);

    return memberships.map((viewer) => ({
      accounts: accounts
        .filter((account) => account.workspaceId === viewer.workspaceId)
        .map(({ id, name, ownerId, createdAt }) => ({
          id,
          name,
          ownerId,
          createdAt,
        })),
      id: viewer.workspaceId,
      viewer: directory.person(viewer),
      people: [...directory.people.values()]
        .filter((person) => person.workspaceId === viewer.workspaceId)
        .map((person) => ({
          ...directory.person(person),
          joinedAt: person.createdAt,
        })),
      projects: rows
        .filter((row) => row.workspaceId === viewer.workspaceId)
        .map((row) => toSnapshot(row, directory)),
    }));
  }

  async findById(projectId: string): Promise<ProjectSnapshot | null> {
    const row = await this.prisma.client.project.findUnique({
      where: { id: projectId },
      include: PROJECT_INCLUDE,
    });

    if (!row) {
      return null;
    }

    return toSnapshot(row, await this.directoryOf([row.workspaceId]));
  }

  async findChange(
    projectId: string,
    changeId: string,
  ): Promise<ChangeDetail | null> {
    const row = await this.prisma.client.changeRequest.findFirst({
      where: { id: changeId, projectId },
      include: {
        project: { select: { workspaceId: true } },
        approvals: { orderBy: { createdAt: 'asc' } },
        events: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!row) {
      return null;
    }

    const directory = await this.directoryOf([row.project.workspaceId]);
    const ref = (id: string) => directory.ref(id);

    return {
      change: new ChangeRequest(
        row.id,
        row.projectId,
        row.state as ChangeState,
        row.proposedOption as OptionKey | null,
        row.proposalVersion,
        row.baselineVersion,
      ),
      code: row.code,
      title: row.title,
      request: row.request,
      rationale: row.rationale,
      source: row.source,
      requester: ref(row.requesterId),
      estimator: ref(row.estimatorId),
      extraHours: row.extraHours,
      scopeClause: row.scopeClause,
      classification: row.classification,
      createdAt: row.createdAt,
      frozen: (row.frozenComparison as Comparison | null) ?? null,
      approvals: row.approvals.map((approval) => ({
        step: approval.step as ApprovalStep,
        roleLabel: approval.roleLabel,
        personId: approval.personId,
        personName: ref(approval.personId).name,
        decision: approval.decision as Verdict,
        reason: approval.reason,
        proposalVersion: approval.proposalVersion,
        createdAt: approval.createdAt,
      })),
      events: row.events.map((event) => ({
        personName: ref(event.personId).name,
        action: event.action,
        detail: event.detail,
        proposalVersion: event.proposalVersion,
        createdAt: event.createdAt,
      })),
    };
  }

  async saveChange(update: ChangeUpdate): Promise<void> {
    const { change, expected } = update;

    try {
      await this.prisma.client.$transaction(async (tx) => {
        const { count } = await tx.changeRequest.updateMany({
          where: {
            id: change.id,
            state: expected.state,
            proposalVersion: expected.proposalVersion,
          },
          data: {
            state: change.state,
            proposedOption: change.proposedOption,
            proposalVersion: change.proposalVersion,
            baselineVersion: change.baselineVersion,
            ...(update.frozen === undefined
              ? {}
              : {
                  frozenComparison:
                    update.frozen === null
                      ? Prisma.DbNull
                      : (update.frozen as unknown as Prisma.InputJsonValue),
                }),
          },
        });

        if (count !== 1) {
          throw new StaleProposalError();
        }

        if (update.approval) {
          await tx.approval.create({
            data: {
              changeId: change.id,
              proposalVersion: change.proposalVersion,
              ...update.approval,
            },
          });
        }

        if (update.baseline) {
          const { personId, finishDate, costPaise, contractPaise, ...rest } =
            update.baseline;

          await tx.baseline.create({
            data: {
              ...rest,
              projectId: change.projectId,
              changeId: change.id,
              createdByPersonId: personId,
              costPaise: BigInt(costPaise),
              contractPaise: BigInt(contractPaise),
              finishDate: new Date(`${finishDate}T00:00:00Z`),
            },
          });
        }

        if (update.deferPackages?.length) {
          await tx.workPackage.updateMany({
            where: {
              projectId: change.projectId,
              code: { in: update.deferPackages },
              status: 'not_started',
            },
            data: { phase: 2 },
          });
        }

        await tx.changeEvent.create({
          data: {
            changeId: change.id,
            proposalVersion: change.proposalVersion,
            ...update.event,
          },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new StaleProposalError();
      }

      throw error;
    }
  }

  private async directoryOf(workspaceIds: string[]): Promise<Directory> {
    const [people, roles] = await Promise.all([
      this.prisma.client.person.findMany({
        where: { workspaceId: { in: workspaceIds } },
      }),
      this.prisma.client.deliveryRole.findMany({
        where: { workspaceId: { in: workspaceIds } },
        orderBy: { position: 'asc' },
      }),
    ]);

    return new Directory(
      new Map(people.map((person) => [person.id, person])),
      roles,
    );
  }
}

function toSnapshot(row: ProjectRow, directory: Directory): ProjectSnapshot {
  const ref = (id: string | null) => directory.ref(id);

  return {
    id: row.id,
    workspaceId: row.workspaceId,
    code: row.code,
    name: row.name,
    stage: row.stage,
    clientId: row.clientId,
    clientName: row.client.name,
    roles: directory.rolesOf(row.workspaceId),
    lead: ref(row.leadId),
    startDate: toIsoDate(row.startDate),
    hoursPerWeek: row.hoursPerWeek,
    costRatePaise: toSafeNumber(row.costRatePaise),
    targetMarginBp: row.targetMarginBp,
    baselines: row.baselines.map((baseline) => ({
      version: baseline.version,
      hours: baseline.hours,
      costPaise: toSafeNumber(baseline.costPaise),
      contractPaise: toSafeNumber(baseline.contractPaise),
      finishDate: toIsoDate(baseline.finishDate),
      reason: baseline.reason,
      createdAt: baseline.createdAt,
    })),
    packages: row.workPackages.map((item) => ({
      id: item.id,
      code: item.code,
      title: item.title,
      deliverable: item.deliverable,
      hours: item.hours,
      hoursSpent: item.hoursSpent,
      status: item.status as CandidatePackage['status'],
      optional: item.optional,
      phase: item.phase,
      dependsOn: item.dependsOn,
      owner: item.ownerId ? ref(item.ownerId) : null,
    })),
    milestones: row.milestones.map((milestone) => ({
      id: milestone.id,
      title: milestone.title,
      dueDate: toIsoDate(milestone.dueDate),
      owner: ref(milestone.ownerId),
      evidence: milestone.evidence,
      done: milestone.done,
    })),
    gates: row.gates.map((gate) => ({
      id: gate.id,
      name: gate.name,
      unit: gate.unit,
      total: gate.total,
      passed: gate.passed,
      sourceVersion: gate.sourceVersion,
      syncedAt: gate.syncedAt,
      owner: ref(gate.ownerId),
      exceptions: gate.exceptions.map((item) => ({
        label: item.label,
        count: item.count,
        owner: ref(item.ownerId),
      })),
    })),
    changes: row.changes.map((change) => ({
      id: change.id,
      code: change.code,
      title: change.title,
      state: change.state as ChangeState,
      extraHours: change.extraHours,
      baselineVersion: change.baselineVersion,
      frozen: (change.frozenComparison as Comparison | null) ?? null,
      submittedAt: latest(
        change.events
          .filter((event) => event.proposalVersion === change.proposalVersion)
          .map((event) => event.createdAt),
      ),
      clientDecidedAt: latest(
        change.approvals
          .filter((item) => item.proposalVersion === change.proposalVersion)
          .map((item) => item.createdAt),
      ),
    })),
  };
}

function latest(dates: Date[]): Date | null {
  return dates.reduce<Date | null>(
    (best, item) => (!best || item > best ? item : best),
    null,
  );
}

function toSafeNumber(value: bigint): number {
  const number = Number(value);

  if (!Number.isSafeInteger(number)) {
    throw new Error('Amount is too large to calculate safely');
  }

  return number;
}
