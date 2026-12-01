import type { Request } from 'express';
import type { Role } from '@/shared/auth/roles/role.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type AuthenticatedRequest = Request & { user?: AuthUser };
