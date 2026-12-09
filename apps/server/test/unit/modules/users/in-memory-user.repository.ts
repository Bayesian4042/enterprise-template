import { User } from '@/modules/users/domain/user.entity.js';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';

export class InMemoryUserRepository extends UserRepositoryPort {
  private readonly rows: Map<string, User>;

  constructor(users: User[]) {
    super();
    this.rows = new Map(users.map((user) => [user.id, user]));
  }

  async findById(id: string): Promise<User | null> {
    return this.rows.get(id) ?? null;
  }

  async findAll(): Promise<User[]> {
    return [...this.rows.values()];
  }

  async save(user: User): Promise<User> {
    this.rows.set(user.id, user);
    return user;
  }
}
