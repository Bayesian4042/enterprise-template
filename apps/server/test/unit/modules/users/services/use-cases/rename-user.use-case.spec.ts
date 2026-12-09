import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { MockInstance } from 'vitest';
import { User } from '@/modules/users/domain/user.js';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import { RenameUserUseCase } from '@/modules/users/services/use-cases/rename-user.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';
import type { Email } from '@/shared/notifications/domain/email.js';
import { EmailQueuePort } from '@/shared/notifications/ports/email-queue.port.js';
import { NotificationsService } from '@/shared/notifications/services/notifications.service.js';
import { QueueEmailUseCase } from '@/shared/notifications/services/use-cases/queue-email.use-case.js';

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

class InMemoryEmailQueue extends EmailQueuePort {
  readonly emails: Email[] = [];

  async enqueue(email: Email): Promise<void> {
    this.emails.push(email);
  }
}

describe('RenameUserUseCase', () => {
  let users: InMemoryUserRepository;
  let emails: InMemoryEmailQueue;
  let findById: MockInstance<UserRepositoryPort['findById']>;
  let save: MockInstance<UserRepositoryPort['save']>;
  let useCase: RenameUserUseCase;

  beforeEach(() => {
    users = new InMemoryUserRepository([
      new User('u1', 'Member', 'member@example.com', 'user', true),
      new User('u2', 'Other', 'other@example.com', 'user', true),
    ]);
    emails = new InMemoryEmailQueue();
    findById = vi.spyOn(users, 'findById');
    save = vi.spyOn(users, 'save');
    useCase = new RenameUserUseCase(
      users,
      new AbilityFactory(),
      new NotificationsService(new QueueEmailUseCase(emails)),
    );
  });

  it('saves a new name for the signed-in user', async () => {
    await expect(useCase.execute(member, 'u1', 'Ada')).resolves.toMatchObject({
      name: 'Ada',
    });
    expect(save).toHaveBeenCalledOnce();
  });

  it('emails the user about the new name', async () => {
    await useCase.execute(member, 'u1', 'Ada');

    expect(emails.emails).toEqual([
      expect.objectContaining({
        to: 'member@example.com',
        subject: 'Your name was changed',
      }),
    ]);
  });

  it('rejects a blank name before saving', async () => {
    await expect(useCase.execute(member, 'u1', '   ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(save).not.toHaveBeenCalled();
    expect(emails.emails).toEqual([]);
  });

  it('refuses another person’s name', async () => {
    await expect(useCase.execute(member, 'u2', 'Ada')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(findById).not.toHaveBeenCalled();
  });

  it('lets an admin rename someone else', async () => {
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
