import type {
  ApprovalRecord,
  ApprovalStep,
  ChangeRequest,
  ChangeState,
  Verdict,
} from '@/modules/projects/domain/change-request.entity.js';
import type { Person } from '@/modules/projects/domain/person.js';
import type {
  PersonRef,
  ProjectSnapshot,
} from '@/modules/projects/domain/project.js';
import type { Comparison, Plan } from '@/modules/projects/domain/scenarios.js';
import type { Workspace } from '@/modules/projects/domain/team.js';

export interface ChangeDetail {
  change: ChangeRequest;
  code: string;
  title: string;
  request: string;
  rationale: string;
  source: string;
  requester: PersonRef;
  estimator: PersonRef;
  extraHours: number;
  scopeClause: string;
  classification: string;
  createdAt: Date;
  frozen: Comparison | null;
  approvals: (ApprovalRecord & { personName: string })[];
  events: {
    personName: string;
    action: string;
    detail: string;
    proposalVersion: number;
    createdAt: Date;
  }[];
}

export interface ChangeUpdate {
  change: ChangeRequest;
  expected: { state: ChangeState; proposalVersion: number };
  event: { personId: string; action: string; detail: string };
  frozen?: Comparison | null;
  approval?: {
    step: ApprovalStep;
    roleLabel: string;
    personId: string;
    decision: Verdict;
    reason: string | null;
  };
  baseline?: Plan & { version: number; reason: string; personId: string };
  deferPackages?: string[];
}

export abstract class ProjectRepositoryPort {
  abstract findViewer(
    userId: string,
    projectId: string,
  ): Promise<Person | null>;
  abstract findAllForUser(
    userId: string,
  ): Promise<{ viewer: Person; project: ProjectSnapshot }[]>;
  abstract findWorkspacesForUser(userId: string): Promise<Workspace[]>;
  abstract findById(projectId: string): Promise<ProjectSnapshot | null>;
  abstract findChange(
    projectId: string,
    changeId: string,
  ): Promise<ChangeDetail | null>;
  abstract saveChange(update: ChangeUpdate): Promise<void>;
}
