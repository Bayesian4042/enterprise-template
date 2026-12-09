import { Injectable } from '@nestjs/common';
import { User } from '@/modules/users/domain/user.entity.js';
import type { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import { PrismaService } from '@/shared/database/prisma.service.js';

@Injectable()
export class UserRepository implements UserRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.client.user.findUnique({ where: { id } });

    return record ? User.from(record) : null;
  }

  async findAll(): Promise<User[]> {
    const records = await this.prisma.client.user.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return records.map((record) => User.from(record));
  }

  async save(user: User): Promise<User> {
    const record = await this.prisma.client.user.update({
      where: { id: user.id },
      data: { name: user.name },
    });

    return User.from(record);
  }
}
