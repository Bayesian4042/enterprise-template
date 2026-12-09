import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { flagByKey } from '@repo/flags';
import { FeatureFlagRepositoryPort } from '@/shared/feature-flags/ports/feature-flag.repository.port.js';
import {
  toFeatureFlagDto,
  type FeatureFlagDto,
} from '@/shared/feature-flags/services/dto/feature-flag.dto.js';

@Injectable()
export class SetFeatureFlagUseCase {
  constructor(private readonly flags: FeatureFlagRepositoryPort) {}

  async execute(key: string, enabled: boolean): Promise<FeatureFlagDto> {
    const flag = flagByKey(key);

    if (!flag) {
      throw new NotFoundException('Feature flag not found');
    }

    if (flag.environments) {
      throw new BadRequestException('This flag follows the environment');
    }

    const saved = await this.flags.save(key, enabled);

    return toFeatureFlagDto(flag, saved.enabled, saved.updatedAt, true);
  }
}
