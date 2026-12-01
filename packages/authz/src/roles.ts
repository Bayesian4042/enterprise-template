export const ROLES = ['admin', 'user'] as const;

export type Role = (typeof ROLES)[number];

export function toRole(value: string | null | undefined): Role {
  return value && (ROLES as readonly string[]).includes(value)
    ? (value as Role)
    : 'user';
}

export function isAdmin(role: Role | undefined): boolean {
  return role === 'admin';
}
