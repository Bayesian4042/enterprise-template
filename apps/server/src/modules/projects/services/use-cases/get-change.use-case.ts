import { Injectable } from '@nestjs/common';
import type { ChangeDto } from '@/modules/projects/services/dto/project.dto.js';
import { toChangeDto } from '@/modules/projects/services/project.presenter.js';
import { ProjectAccess } from '@/modules/projects/services/use-cases/project-access.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class GetChangeUseCase {
  constructor(private readonly access: ProjectAccess) {}

  async execute(
    actor: AuthUser,
    projectId: string,
    changeId: string,
  ): Promise<ChangeDto> {
    const { viewer, project, detail } = await this.access.openChange(
      actor.id,
      projectId,
      changeId,
    );

    return toChangeDto(project, detail, viewer);
  }
}
