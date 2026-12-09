import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { User } from '@/modules/users/domain/user.js';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import { GetUserUseCase } from '@/modules/users/services/use-cases/get-user.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';

const member: AuthUser = {
  id: 'u1',
  email: 'member@example.com',
  name: 'Member',
  role: 'user',
};
const admin: AuthUser = {
  id: 'a1',
  email: 'admin@example.com',
  name: 'Admin',
  role: 'admin',
};

class InMemoryUserRepository extends UserRepositoryPort {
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

describe('GetUserUseCase', () => {
  let users: InMemoryUserRepository;
  let useCase: GetUserUseCase;

  beforeEach(() => {
    users = new InMemoryUserRepository([
      new User('u2', 'Other', 'other@example.com', 'user', true),
    ]);
    useCase = new GetUserUseCase(users, new AbilityFactory());
  });

  it('returns the user to an admin', async () => {
    await expect(useCase.execute(admin, 'u2')).resolves.toMatchObject({
      id: 'u2',
      email: 'other@example.com',
    });
  });

  it('refuses another user’s account without looking it up', async () => {
    const findById = vi.spyOn(users, 'findById');

    await expect(useCase.execute(member, 'u2')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(findById).not.toHaveBeenCalled();
  });

  it('reports a missing user as not found', async () => {
    await expect(useCase.execute(admin, 'missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
