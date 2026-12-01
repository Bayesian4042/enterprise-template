import { SetMetadata } from '@nestjs/common';
import type { AppAbility } from '@/shared/auth/policies/ability.factory.js';

export type PolicyHandler = (ability: AppAbility) => boolean;

export const CHECK_POLICIES = 'checkPolicies';

export const CheckPolicies = (...handlers: PolicyHandler[]) =>
  SetMetadata(CHECK_POLICIES, handlers);
