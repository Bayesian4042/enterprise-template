import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { subject } from '@casl/ability';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
import {
  toUserDto,
  type UserDto,
} from '@/modules/users/services/dto/user.dto.js';

@Injectable()
export class GetUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly abilities: AbilityFactory,
  ) {}

  async execute(actor: AuthUser, userId: string): Promise<UserDto> {
    const ability = this.abilities.createFor(actor);

    if (ability.cannot('read', subject('User', { id: userId }))) {
      throw new ForbiddenException();
    }

    const user = await this.users.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return toUserDto(user);
  }
}
