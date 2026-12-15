import { Controller, Get } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { TeamMemberDto } from '@/modules/projects/services/dto/project.dto.js';
import { ListTeamUseCase } from '@/modules/projects/services/use-cases/list-team.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { CurrentUser } from '@/shared/auth/decorators/current-user.decorator.js';

@Controller('team')
export class TeamController {
  constructor(private readonly team: ListTeamUseCase) {}

  @Get()
  @ZodResponse({ status: 200, type: [TeamMemberDto] })
  list(@CurrentUser() actor: AuthUser): Promise<TeamMemberDto[]> {
    return this.team.execute(actor);
  }
}
