import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '@/shared/auth/auth-user.js';
import {
  CHECK_POLICIES,
  type PolicyHandler,
} from '@/shared/auth/decorators/check-policies.decorator.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly abilities: AbilityFactory,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const handlers =
      this.reflector.getAllAndOverride<PolicyHandler[] | undefined>(
        CHECK_POLICIES,
        [context.getHandler(), context.getClass()],
      ) ?? [];
    if (handlers.length === 0) {
      return true;
    }

    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    if (!user) {
      throw new ForbiddenException();
    }

    const ability = this.abilities.createFor(user);
    if (!handlers.every((handler) => handler(ability))) {
      throw new ForbiddenException();
    }
    return true;
  }
}
