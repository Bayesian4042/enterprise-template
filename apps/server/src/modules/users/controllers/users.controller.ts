import { Controller, Get, Param } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  UserDto,
  UserIdParamsDto,
} from '@/modules/users/services/dto/user.dto.js';
import { UsersService } from '@/modules/users/services/users.service.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { CheckPolicies } from '@/shared/auth/decorators/check-policies.decorator.js';
import { CurrentUser } from '@/shared/auth/decorators/current-user.decorator.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @CheckPolicies((ability) => ability.can('manage', 'User'))
  @ZodResponse({ status: 200, type: [UserDto] })
  list(): Promise<UserDto[]> {
    return this.users.listUsers();
  }

  @Get('me')
  @ZodResponse({ status: 200, type: UserDto })
  me(@CurrentUser() actor: AuthUser): Promise<UserDto> {
    return this.users.getCurrentUser(actor);
  }

  @Get(':id')
  @ZodResponse({ status: 200, type: UserDto })
  findOne(
    @CurrentUser() actor: AuthUser,
    @Param() params: UserIdParamsDto,
  ): Promise<UserDto> {
    return this.users.getUser(actor, params.id);
  }
}
