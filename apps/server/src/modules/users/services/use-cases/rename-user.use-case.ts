import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { subject } from '@repo/authz';
import { User } from '@/modules/users/domain/user.entity.js';
import { InvalidUserNameError } from '@/modules/users/exception/invalid-user-name.exception.js';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import {
  toUserDto,
  type UserDto,
} from '@/modules/users/services/dto/user.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';
import { NotificationsService } from '@/shared/notifications/services/notifications.service.js';

@Injectable()
export class RenameUserUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly abilities: AbilityFactory,
    private readonly notifications: NotificationsService,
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

    await this.notifications.sendEmail({
      to: saved.email,
      subject: 'Your name was changed',
      text: `The name on your account is now "${saved.name}". If you did not make this change, contact your administrator.`,
    });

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
