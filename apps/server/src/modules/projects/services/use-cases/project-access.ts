import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { Person } from '@/modules/projects/domain/person.js';
import {
  canSee,
  type ProjectSnapshot,
} from '@/modules/projects/domain/project.js';
import {
  ChangeRuleError,
  StaleProposalError,
} from '@/modules/projects/exception/change-rule.exception.js';
import {
  ProjectRepositoryPort,
  type ChangeDetail,
} from '@/modules/projects/ports/project.repository.port.js';

@Injectable()
export class ProjectAccess {
  constructor(private readonly projects: ProjectRepositoryPort) {}

  async open(
    userId: string,
    projectId: string,
  ): Promise<{ viewer: Person; project: ProjectSnapshot }> {
    const viewer = await this.projects.findViewer(userId, projectId);
    const project = viewer ? await this.projects.findById(projectId) : null;

    // Same answer as a missing project, so access probes learn nothing.
    if (!viewer || !project || !canSee(viewer, project)) {
      throw new NotFoundException('Project not found');
    }

    return { viewer, project };
  }

  async openChange(userId: string, projectId: string, changeId: string) {
    const { viewer, project } = await this.open(userId, projectId);
    const detail = await this.projects.findChange(projectId, changeId);

    if (!detail) {
      throw new NotFoundException('Change not found');
    }

    return { viewer, project, detail };
  }

  async reload(
    projectId: string,
    changeId: string,
  ): Promise<{ project: ProjectSnapshot; detail: ChangeDetail }> {
    const [project, detail] = await Promise.all([
      this.projects.findById(projectId),
      this.projects.findChange(projectId, changeId),
    ]);

    if (!project || !detail) {
      throw new NotFoundException('Change not found');
    }

    return { project, detail };
  }
}

export function forbidUnless(allowed: boolean, message: string) {
  if (!allowed) {
    throw new ForbiddenException(message);
  }
}

export async function asHttp<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof StaleProposalError) {
      throw new ConflictException(error.message);
    }

    if (error instanceof ChangeRuleError) {
      throw new UnprocessableEntityException(error.message);
    }

    throw error;
  }
}
