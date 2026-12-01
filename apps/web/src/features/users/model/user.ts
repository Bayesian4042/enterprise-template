import type { Role } from '@/shared/auth/role';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  emailVerified: boolean;
}
