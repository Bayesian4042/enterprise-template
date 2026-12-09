import { Injectable } from '@nestjs/common';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import {
  toUserDto,
  type UserDto,
} from '@/modules/users/services/dto/user.dto.js';

@Injectable()
export class ListUsersUseCase {
  constructor(private readonly users: UserRepositoryPort) {}

  async execute(): Promise<UserDto[]> {
    const users = await this.users.findAll();

    return users.map(toUserDto);
  }
}
