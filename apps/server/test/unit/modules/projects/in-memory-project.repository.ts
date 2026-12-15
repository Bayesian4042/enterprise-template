import type { Person } from '@/modules/projects/domain/person.js';
import type { ProjectSnapshot } from '@/modules/projects/domain/project.js';
import type { Workspace } from '@/modules/projects/domain/team.js';
import { StaleProposalError } from '@/modules/projects/exception/change-rule.exception.js';
import {
  ProjectRepositoryPort,
  type ChangeDetail,
  type ChangeUpdate,
} from '@/modules/projects/ports/project.repository.port.js';

export class InMemoryProjectRepository extends ProjectRepositoryPort {
  readonly members = new Map<string, Person>();

  constructor(
    public project: ProjectSnapshot,
    public detail: ChangeDetail,
  ) {
    super();
  }

  async findViewer(userId: string, projectId: string): Promise<Person | null> {
    return projectId === this.project.id
      ? (this.members.get(userId) ?? null)
      : null;
  }

  async findAllForUser(userId: string) {
    const viewer = this.members.get(userId);

    return viewer ? [{ viewer, project: this.project }] : [];
  }

  async findWorkspacesForUser(userId: string): Promise<Workspace[]> {
    const viewer = this.members.get(userId);
    const people = [...this.members.values()].map((person) => ({
      ...person,
      joinedAt: new Date('2026-01-05'),
    }));

    return viewer
      ? [
          {
            id: this.project.workspaceId,
            viewer,
            people,
            projects: [this.project],
            accounts: [
              {
                id: this.project.clientId,
                name: this.project.clientName,
                ownerId: null,
                createdAt: new Date('2025-03-01'),
              },
            ],
          },
        ]
      : [];
  }

  async findById(projectId: string): Promise<ProjectSnapshot | null> {
    return projectId === this.project.id ? this.project : null;
  }

  async findChange(
    projectId: string,
    changeId: string,
  ): Promise<ChangeDetail | null> {
    return projectId === this.project.id && changeId === this.detail.change.id
      ? this.detail
      : null;
  }

  async saveChange(update: ChangeUpdate): Promise<void> {
    const current = this.detail.change;
    const { approval, baseline, change, event } = update;

    if (
      current.state !== update.expected.state ||
      current.proposalVersion !== update.expected.proposalVersion
    ) {
      throw new StaleProposalError();
    }

    if (
      baseline &&
      this.project.baselines.some((item) => item.version === baseline.version)
    ) {
      throw new StaleProposalError();
    }

    const person = [...this.members.values()].find(
      (item) => item.id === event.personId,
    );

    this.detail = {
      ...this.detail,
      change,
      frozen: update.frozen === undefined ? this.detail.frozen : update.frozen,
      approvals: approval
        ? [
            ...this.detail.approvals,
            {
              ...approval,
              personName: person?.name ?? '',
              proposalVersion: change.proposalVersion,
              createdAt: new Date(),
            },
          ]
        : this.detail.approvals,
      events: [
        {
          personName: person?.name ?? '',
          action: event.action,
          detail: event.detail,
          proposalVersion: change.proposalVersion,
          createdAt: new Date(),
        },
        ...this.detail.events,
      ],
    };

    const frozen = this.detail.frozen;

    this.project = {
      ...this.project,
      baselines: baseline
        ? [...this.project.baselines, { ...baseline, createdAt: new Date() }]
        : this.project.baselines,
      packages: this.project.packages.map((item) =>
        update.deferPackages?.includes(item.code)
          ? { ...item, phase: 2 }
          : item),
      changes: this.project.changes.map((item) =>
        item.id === change.id
          ? {
              ...item,
              state: change.state,
              baselineVersion: change.baselineVersion,
              frozen,
            }
          : item),
    };
  }
}
