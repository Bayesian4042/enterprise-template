import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import type {
  AuthenticatedRequest,
  AuthUser,
} from '@/shared/auth/auth-user.js';

export const CurrentUser = createParamDecorator((
  _data: unknown,
  context: ExecutionContext,
): AuthUser => {
  const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
  if (!user) {
    throw new UnauthorizedException();
  }

  return user;
});
