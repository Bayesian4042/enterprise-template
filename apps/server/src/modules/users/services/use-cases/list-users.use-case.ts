import { Injectable } from '@nestjs/common';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
import {
  toUserDto,
  type UserDto,
} from '@/modules/users/services/dto/user.dto.js';

@Injectable()
export class ListUsersUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(): Promise<UserDto[]> {
    const users = await this.users.findAll();

    return users.map(toUserDto);
  }
}
