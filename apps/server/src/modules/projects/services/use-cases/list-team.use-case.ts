import { Injectable } from '@nestjs/common';
import { canSee } from '@/modules/projects/domain/project.js';
import { teamOf } from '@/modules/projects/domain/team.js';
import { toIsoDate } from '@/modules/projects/domain/working-calendar.js';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import type { TeamMemberDto } from '@/modules/projects/services/dto/project.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class ListTeamUseCase {
  constructor(private readonly projects: ProjectRepositoryPort) {}

  async execute(actor: AuthUser): Promise<TeamMemberDto[]> {
    const workspaces = await this.projects.findWorkspacesForUser(actor.id);

    const visible = workspaces.map((workspace) => ({
      ...workspace,
      projects: workspace.projects.filter((project) =>
        canSee(workspace.viewer, project)),
    }));

    return visible.flatMap(teamOf).map((row) => ({
      id: row.person.id,
      name: row.person.name,
      role: row.person.role.key,
      roleLabel: row.person.role.label,
      side: row.person.side,
      you: row.you,
      projects: row.projects,
      openItems: row.openItems,
      nextDue: row.nextDue,
      joinedAt: toIsoDate(row.person.joinedAt),
    }));
  }
}
