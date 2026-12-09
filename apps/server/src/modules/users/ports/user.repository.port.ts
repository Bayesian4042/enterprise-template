import type { User } from '@/modules/users/domain/user.entity.js';

export abstract class UserRepositoryPort {
  abstract findById(id: string): Promise<User | null>;
  abstract findAll(): Promise<User[]>;
  abstract save(user: User): Promise<User>;
}
