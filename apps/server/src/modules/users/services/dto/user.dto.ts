import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ROLES } from '@repo/authz/roles';
import type { User } from '@/modules/users/domain/user.entity.js';

const UserSchema = z.object({
  id: z.string().meta({ description: 'User id.' }),
  name: z.string().meta({ description: 'Display name.' }),
  email: z.string().meta({ description: 'Email address.' }),
  role: z.enum(ROLES).meta({ description: '`admin` or `user`.' }),
  emailVerified: z
    .boolean()
    .meta({ description: 'Whether the address has been confirmed.' }),
});

export class UserDto extends createZodDto(UserSchema) {}

export class RenameUserDto extends createZodDto(
  z.object({
    name: z.string().meta({ description: 'Display name.' }),
  }),
) {}

export class UserIdParamsDto extends createZodDto(
  z.object({
    id: z.string().min(1),
  }),
) {}

export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified,
  };
}
