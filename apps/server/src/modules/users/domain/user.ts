import { toRole, type Role } from '@/shared/auth/roles/role.js';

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
    return this.role === 'admin';
  }
}
