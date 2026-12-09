import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { User } from '@/modules/users/domain/user.js';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
import { RenameUserUseCase } from '@/modules/users/services/use-cases/rename-user.use-case.js';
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

describe('RenameUserUseCase', () => {
  const stored = new User('u1', 'Member', 'member@example.com', 'user', true);
  let findById: ReturnType<typeof vi.fn<UserRepository['findById']>>;
  let save: ReturnType<typeof vi.fn<UserRepository['save']>>;
  let useCase: RenameUserUseCase;

  beforeEach(() => {
    findById = vi.fn<UserRepository['findById']>(async (id) =>
      id === stored.id ? stored : null);
    save = vi.fn<UserRepository['save']>(async (user) => user);
    useCase = new RenameUserUseCase(
      { findById, save } as unknown as UserRepository,
      new AbilityFactory(),
    );
  });

  it('saves a new name for the signed-in user', async () => {
    await expect(useCase.execute(member, 'u1', 'Ada')).resolves.toMatchObject({
      name: 'Ada',
    });
    expect(save).toHaveBeenCalledOnce();
  });

  it('rejects a blank name before saving', async () => {
    await expect(useCase.execute(member, 'u1', '   ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(save).not.toHaveBeenCalled();
  });

  it('refuses another person’s name', async () => {
    await expect(useCase.execute(member, 'u2', 'Ada')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(findById).not.toHaveBeenCalled();
  });

  it('lets an admin rename someone else', async () => {
    findById.mockResolvedValue(
      new User('u2', 'Other', 'other@example.com', 'user', true),
    );

    await expect(useCase.execute(admin, 'u2', 'Ada')).resolves.toMatchObject({
      id: 'u2',
      name: 'Ada',
    });
  });

  it('reports a missing user as not found', async () => {
    await expect(
      useCase.execute(admin, 'missing', 'Ada'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
