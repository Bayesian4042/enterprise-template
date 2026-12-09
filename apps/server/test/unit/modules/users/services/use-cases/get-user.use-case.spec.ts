import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { admin, member } from '@test/modules/users/auth-users.js';
import { InMemoryUserRepository } from '@test/modules/users/in-memory-user.repository.js';
import { User } from '@/modules/users/domain/user.entity.js';
import { GetUserUseCase } from '@/modules/users/services/use-cases/get-user.use-case.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';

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
