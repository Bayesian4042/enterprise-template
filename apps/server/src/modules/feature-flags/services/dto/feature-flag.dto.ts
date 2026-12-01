import { IsBoolean } from 'class-validator';
import type { FlagDefinition } from '@repo/flags';

export class FeatureFlagDto {
  /** Stable flag key, such as `ops_maintenance`. */
  key: string;

  /** `release`, `experiment`, `ops`, or `permission`. */
  type: FlagDefinition['type'];

  /** What the flag controls. */
  description: string;

  /** Team that owns the flag. */
  owner: string;

  /** Apps that read this flag. */
  apps: string[];

  /** Whether the flag is on. A flag with no saved state is off. */
  enabled: boolean;

  /** Whether an admin can change this flag. Environment flags cannot. */
  adjustable: boolean;

  /** Day the flag should be removed. Null for a permanent flag. */
  expectedRemovalDate: string | null;

  /** When the state was last saved. Null until the first change. */
  updatedAt: string | null;
}

export class UpdateFeatureFlagDto {
  /** Whether the flag is on. */
  @IsBoolean()
  enabled: boolean;
}

export function toFeatureFlagDto(
  flag: FlagDefinition,
  enabled: boolean,
  updatedAt: Date | null,
  adjustable: boolean,
): FeatureFlagDto {
  const dto = new FeatureFlagDto();

  dto.key = flag.key;
  dto.type = flag.type;
  dto.description = flag.description;
  dto.owner = flag.owner;
  dto.apps = [...flag.apps];
  dto.enabled = enabled;
  dto.adjustable = adjustable;
  dto.expectedRemovalDate = flag.expectedRemovalDate;
  dto.updatedAt = updatedAt ? updatedAt.toISOString() : null;

  return dto;
}
