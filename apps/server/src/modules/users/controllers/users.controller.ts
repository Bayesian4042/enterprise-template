import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  RenameUserDto,
  UserDto,
  UserIdParamsDto,
} from '@/modules/users/services/dto/user.dto.js';
import { UsersService } from '@/modules/users/services/users.service.js';
import { Audit } from '@/shared/audit/controllers/audit.decorator.js';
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

  @Patch(':id')
  @Audit('users.renamed', { target: 'User', targetParam: 'id' })
  @ZodResponse({ status: 200, type: UserDto })
  rename(
    @CurrentUser() actor: AuthUser,
    @Param() params: UserIdParamsDto,
    @Body() body: RenameUserDto,
  ): Promise<UserDto> {
    return this.users.rename(actor, params.id, body.name);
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
