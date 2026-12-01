import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { User } from '@/modules/users/domain/user.js';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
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

describe('GetUserUseCase', () => {
  const stored = new User('u2', 'Other', 'other@example.com', 'user', true);
  let findById: ReturnType<typeof vi.fn<UserRepository['findById']>>;
  let useCase: GetUserUseCase;

  beforeEach(() => {
    findById = vi.fn<UserRepository['findById']>(async (id) =>
      id === stored.id ? stored : null);
    const users = {
      findById,
      findAll: vi.fn(async () => [stored]),
    } as unknown as UserRepository;
    useCase = new GetUserUseCase(users, new AbilityFactory());
  });

  it('returns the user to an admin', async () => {
    await expect(useCase.execute(admin, 'u2')).resolves.toMatchObject({
      id: 'u2',
      email: 'other@example.com',
    });
  });

  it('refuses another user’s account without looking it up', async () => {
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
