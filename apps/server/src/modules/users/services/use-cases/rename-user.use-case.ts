import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { subject } from '@repo/authz';
import { User } from '@/modules/users/domain/user.js';
import { InvalidUserNameError } from '@/modules/users/exception/invalid-user-name.exception.js';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
import {
  toUserDto,
  type UserDto,
} from '@/modules/users/services/dto/user.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';

@Injectable()
export class RenameUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly abilities: AbilityFactory,
  ) {}

  async execute(
    actor: AuthUser,
    userId: string,
    name: string,
  ): Promise<UserDto> {
    const ability = this.abilities.createFor(actor);

    if (ability.cannot('update', subject('User', { id: userId }), 'name')) {
      throw new ForbiddenException();
    }

    const user = await this.users.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const renamed = this.rename(user, name);
    const saved = await this.users.save(renamed);

    return toUserDto(saved);
  }

  private rename(user: User, name: string): User {
    try {
      return user.changeName(name);
    } catch (error) {
      if (error instanceof InvalidUserNameError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }
}
