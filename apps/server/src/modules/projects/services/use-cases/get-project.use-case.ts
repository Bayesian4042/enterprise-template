import { Injectable } from '@nestjs/common';
import type { ProjectDto } from '@/modules/projects/services/dto/project.dto.js';
import { toProjectDto } from '@/modules/projects/services/project.presenter.js';
import { ProjectAccess } from '@/modules/projects/services/use-cases/project-access.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class GetProjectUseCase {
  constructor(private readonly access: ProjectAccess) {}

  async execute(actor: AuthUser, projectId: string): Promise<ProjectDto> {
    const { viewer, project } = await this.access.open(actor.id, projectId);

    return toProjectDto(project, viewer);
  }
}
