import { Injectable } from '@nestjs/common';
import { canSee } from '@/modules/projects/domain/project.js';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import type { ProjectSummaryDto } from '@/modules/projects/services/dto/project.dto.js';
import { toSummaryDto } from '@/modules/projects/services/project.presenter.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class ListProjectsUseCase {
  constructor(private readonly projects: ProjectRepositoryPort) {}

  async execute(actor: AuthUser): Promise<ProjectSummaryDto[]> {
    const rows = await this.projects.findAllForUser(actor.id);

    return rows
      .filter(({ project, viewer }) => canSee(viewer, project))
      .map(({ project, viewer }) => toSummaryDto(project, viewer));
  }
}
