import { Injectable } from '@nestjs/common';
import type { UserDto } from '@/modules/users/services/dto/user.dto.js';
import { GetUserUseCase } from '@/modules/users/services/use-cases/get-user.use-case.js';
import { ListUsersUseCase } from '@/modules/users/services/use-cases/list-users.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  getUser(actor: AuthUser, userId: string): Promise<UserDto> {
    return this.getUserUseCase.execute(actor, userId);
  }

  getCurrentUser(actor: AuthUser): Promise<UserDto> {
    return this.getUserUseCase.execute(actor, actor.id);
  }

  listUsers(): Promise<UserDto[]> {
    return this.listUsersUseCase.execute();
  }
}
