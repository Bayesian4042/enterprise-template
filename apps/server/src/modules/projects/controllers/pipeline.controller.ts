import { Controller, Get } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { DealDto } from '@/modules/projects/services/dto/project.dto.js';
import { ListPipelineUseCase } from '@/modules/projects/services/use-cases/list-pipeline.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { CurrentUser } from '@/shared/auth/decorators/current-user.decorator.js';

@Controller('pipeline')
export class PipelineController {
  constructor(private readonly pipeline: ListPipelineUseCase) {}

  @Get()
  @ZodResponse({ status: 200, type: [DealDto] })
  list(@CurrentUser() actor: AuthUser): Promise<DealDto[]> {
    return this.pipeline.execute(actor);
  }
}
