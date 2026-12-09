import type { AuthUser } from '@/shared/auth/auth-user.js';

export const member: AuthUser = {
  id: 'u1',
  email: 'member@example.com',
  name: 'Member',
  role: 'user',
};

export const admin: AuthUser = {
  id: 'a1',
  email: 'admin@example.com',
  name: 'Admin',
  role: 'admin',
};
