export const ROLE = {
  admin: 'admin',
  user: 'user',
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

export function isAdmin(role: Role | undefined): boolean {
  return role === ROLE.admin;
}
