import type { Role } from '@/shared/auth/roles/role.js';
import type { User } from '@/modules/users/domain/user.js';

export class UserDto {
  /** User id. */
  id: string;

  /** Display name. */
  name: string;

  /** Email address. */
  email: string;

  /** `admin` or `user`. */
  role: Role;

  /** Whether the address has been confirmed. */
  emailVerified: boolean;
}

export function toUserDto(user: User): UserDto {
  const dto = new UserDto();

  dto.id = user.id;
  dto.name = user.name;
  dto.email = user.email;
  dto.role = user.role;
  dto.emailVerified = user.emailVerified;

  return dto;
}
