import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  ChangeDto,
  ChangeParamsDto,
  DecideChangeDto,
  ProjectDto,
  ProjectParamsDto,
  ProjectSummaryDto,
  ProposeOptionDto,
  SubmitChangeDto,
} from '@/modules/projects/services/dto/project.dto.js';
import { ProjectsService } from '@/modules/projects/services/projects.service.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { CurrentUser } from '@/shared/auth/decorators/current-user.decorator.js';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @ZodResponse({ status: 200, type: [ProjectSummaryDto] })
  list(@CurrentUser() actor: AuthUser): Promise<ProjectSummaryDto[]> {
    return this.projects.list(actor);
  }

  @Get(':projectId')
  @ZodResponse({ status: 200, type: ProjectDto })
  find(
    @CurrentUser() actor: AuthUser,
    @Param() params: ProjectParamsDto,
  ): Promise<ProjectDto> {
    return this.projects.find(actor, params.projectId);
  }

  @Get(':projectId/changes/:changeId')
  @ZodResponse({ status: 200, type: ChangeDto })
  findChange(
    @CurrentUser() actor: AuthUser,
    @Param() params: ChangeParamsDto,
  ): Promise<ChangeDto> {
    return this.projects.findChange(actor, params);
  }

  @Post(':projectId/changes/:changeId/proposal')
  @HttpCode(200)
  @ZodResponse({ status: 200, type: ChangeDto })
  propose(
    @CurrentUser() actor: AuthUser,
    @Param() params: ChangeParamsDto,
    @Body() body: ProposeOptionDto,
  ): Promise<ChangeDto> {
    return this.projects.propose(actor, params, body);
  }

  @Post(':projectId/changes/:changeId/submission')
  @HttpCode(200)
  @ZodResponse({ status: 200, type: ChangeDto })
  submit(
    @CurrentUser() actor: AuthUser,
    @Param() params: ChangeParamsDto,
    @Body() body: SubmitChangeDto,
  ): Promise<ChangeDto> {
    return this.projects.submit(actor, params, body.expectedVersion);
  }

  @Post(':projectId/changes/:changeId/decisions')
  @HttpCode(200)
  @ZodResponse({ status: 200, type: ChangeDto })
  decide(
    @CurrentUser() actor: AuthUser,
    @Param() params: ChangeParamsDto,
    @Body() body: DecideChangeDto,
  ): Promise<ChangeDto> {
    return this.projects.decide(actor, params, body);
  }
}
