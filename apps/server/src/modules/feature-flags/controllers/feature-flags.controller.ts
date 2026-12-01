import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { Audit } from '@/shared/audit/controllers/audit.decorator.js';
import { CheckPolicies } from '@/shared/auth/decorators/check-policies.decorator.js';
import {
  UpdateFeatureFlagDto,
  type FeatureFlagDto,
} from '@/modules/feature-flags/services/dto/feature-flag.dto.js';
import { FeatureFlagsService } from '@/modules/feature-flags/services/feature-flags.service.js';

@Controller('feature-flags')
export class FeatureFlagsController {
  constructor(private readonly flags: FeatureFlagsService) {}

  @Get()
  @CheckPolicies((ability) => ability.can('read', 'FeatureFlag'))
  list(): Promise<FeatureFlagDto[]> {
    return this.flags.list();
  }

  @Patch(':key')
  @CheckPolicies((ability) => ability.can('update', 'FeatureFlag'))
  @Audit('feature_flags.updated', {
    target: 'FeatureFlag',
    targetParam: 'key',
  })
  update(
    @Param('key') key: string,
    @Body() body: UpdateFeatureFlagDto,
  ): Promise<FeatureFlagDto> {
    return this.flags.setEnabled(key, body.enabled);
  }
}
