import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { FLAG_TYPES, type FlagDefinition } from '@repo/flags';

const FeatureFlagSchema = z.object({
  key: z
    .string()
    .meta({ description: 'Stable flag key, such as `ops_maintenance`.' }),
  type: z
    .enum(FLAG_TYPES)
    .meta({ description: '`release`, `experiment`, `ops`, or `permission`.' }),
  description: z.string().meta({ description: 'What the flag controls.' }),
  owner: z.string().meta({ description: 'Team that owns the flag.' }),
  apps: z.array(z.string()).meta({ description: 'Apps that read this flag.' }),
  enabled: z.boolean().meta({
    description: 'Whether the flag is on. A flag with no saved state is off.',
  }),
  adjustable: z.boolean().meta({
    description:
      'Whether an admin can change this flag. Environment flags cannot.',
  }),
  expectedRemovalDate: z.string().nullable().meta({
    description: 'Day the flag should be removed. Null for a permanent flag.',
  }),
  updatedAt: z.string().nullable().meta({
    description: 'When the state was last saved. Null until the first change.',
  }),
});

export class FeatureFlagDto extends createZodDto(FeatureFlagSchema) {}

export class UpdateFeatureFlagDto extends createZodDto(
  z.object({
    enabled: z.boolean().meta({ description: 'Whether the flag is on.' }),
  }),
) {}

export class FeatureFlagKeyParamsDto extends createZodDto(
  z.object({
    key: z.string().min(1),
  }),
) {}

export function toFeatureFlagDto(
  flag: FlagDefinition,
  enabled: boolean,
  updatedAt: Date | null,
  adjustable: boolean,
): FeatureFlagDto {
  return {
    key: flag.key,
    type: flag.type,
    description: flag.description,
    owner: flag.owner,
    apps: [...flag.apps],
    enabled,
    adjustable,
    expectedRemovalDate: flag.expectedRemovalDate,
    updatedAt: updatedAt ? updatedAt.toISOString() : null,
  };
}
