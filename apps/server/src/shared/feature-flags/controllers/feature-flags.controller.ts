import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { Audit } from '@/shared/audit/controllers/audit.decorator.js';
import { CheckPolicies } from '@/shared/auth/decorators/check-policies.decorator.js';
import {
  FeatureFlagDto,
  FeatureFlagKeyParamsDto,
  UpdateFeatureFlagDto,
} from '@/shared/feature-flags/services/dto/feature-flag.dto.js';
import { FeatureFlagsService } from '@/shared/feature-flags/services/feature-flags.service.js';

@Controller('feature-flags')
export class FeatureFlagsController {
  constructor(private readonly flags: FeatureFlagsService) {}

  @Get()
  @CheckPolicies((ability) => ability.can('read', 'FeatureFlag'))
  @ZodResponse({ status: 200, type: [FeatureFlagDto] })
  list(): Promise<FeatureFlagDto[]> {
    return this.flags.list();
  }

  @Patch(':key')
  @CheckPolicies((ability) => ability.can('update', 'FeatureFlag'))
  @Audit('feature_flags.updated', {
    target: 'FeatureFlag',
    targetParam: 'key',
  })
  @ZodResponse({ status: 200, type: FeatureFlagDto })
  update(
    @Param() params: FeatureFlagKeyParamsDto,
    @Body() body: UpdateFeatureFlagDto,
  ): Promise<FeatureFlagDto> {
    return this.flags.setEnabled(params.key, body.enabled);
  }
}
