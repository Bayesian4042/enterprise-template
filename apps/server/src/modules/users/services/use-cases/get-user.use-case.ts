import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { subject } from '@repo/authz';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import {
  toUserDto,
  type UserDto,
} from '@/modules/users/services/dto/user.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';

@Injectable()
export class GetUserUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly abilities: AbilityFactory,
  ) {}

  async execute(actor: AuthUser, userId: string): Promise<UserDto> {
    if (!this.canRead(actor, userId)) {
      throw new ForbiddenException();
    }

    const user = await this.users.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return toUserDto(user);
  }

  private canRead(actor: AuthUser, userId: string): boolean {
    const ability = this.abilities.createFor(actor);

    return ability.can('read', subject('User', { id: userId }));
  }
}
