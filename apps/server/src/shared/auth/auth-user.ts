import type { Request } from 'express';
import type { Role } from '@repo/authz/roles';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type AuthenticatedRequest = Request & { user?: AuthUser };
