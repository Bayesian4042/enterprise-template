import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';
import { AUTH, type Auth } from '@/shared/auth/auth.js';
import type { AuthenticatedRequest } from '@/shared/auth/auth-user.js';
import { IS_PUBLIC } from '@/shared/auth/decorators/public.decorator.js';
import { toRole } from '@/shared/auth/roles/role.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(AUTH) private readonly auth: Auth,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const result = await this.auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!result) {
      throw new UnauthorizedException();
    }

    request.user = {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role: toRole(result.user.role),
    };
    return true;
  }
}
