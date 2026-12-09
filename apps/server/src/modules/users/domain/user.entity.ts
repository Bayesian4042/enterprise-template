import { isAdmin, toRole, type Role } from '@repo/authz/roles';
import { InvalidUserNameError } from '@/modules/users/exception/invalid-user-name.exception.js';

const MAX_NAME_LENGTH = 80;

export class User {
  static from(record: {
    id: string;
    name: string;
    email: string;
    role: string;
    emailVerified: boolean;
  }): User {
    return new User(
      record.id,
      record.name,
      record.email,
      toRole(record.role),
      record.emailVerified,
    );
  }

  constructor(
    readonly id: string,
    readonly name: string,
    readonly email: string,
    readonly role: Role,
    readonly emailVerified: boolean,
  ) {}

  get isAdmin(): boolean {
    return isAdmin(this.role);
  }

  changeName(name: string): User {
    const trimmed = name.trim();

    if (trimmed.length === 0 || trimmed.length > MAX_NAME_LENGTH) {
      throw new InvalidUserNameError();
    }

    return new User(
      this.id,
      trimmed,
      this.email,
      this.role,
      this.emailVerified,
    );
  }
}
