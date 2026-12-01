import { Controller, Get, Param } from '@nestjs/common';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { CheckPolicies } from '@/shared/auth/decorators/check-policies.decorator.js';
import { CurrentUser } from '@/shared/auth/decorators/current-user.decorator.js';
import type { UserDto } from '@/modules/users/services/dto/user.dto.js';
import { UsersService } from '@/modules/users/services/users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @CheckPolicies((ability) => ability.can('manage', 'User'))
  list(): Promise<UserDto[]> {
    return this.users.listUsers();
  }

  @Get('me')
  me(@CurrentUser() actor: AuthUser): Promise<UserDto> {
    return this.users.getCurrentUser(actor);
  }

  @Get(':id')
  findOne(
    @CurrentUser() actor: AuthUser,
    @Param('id') id: string,
  ): Promise<UserDto> {
    return this.users.getUser(actor, id);
  }
}
