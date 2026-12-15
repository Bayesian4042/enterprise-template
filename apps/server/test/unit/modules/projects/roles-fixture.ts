import { DEFAULT_ROLES, type Role } from '@/modules/projects/domain/person.js';

// Fresh copies, so a test can reconfigure roles without leaking into others.
export function defaultRoles(): Role[] {
  return DEFAULT_ROLES.map(({ key, label, side, capabilities }) => ({
    key,
    label,
    side,
    capabilities: [...capabilities],
  }));
}

export function role(key: string): Role {
  const found = defaultRoles().find((item) => item.key === key);

  if (!found) {
    throw new Error(`No default role ${key}`);
  }

  return found;
}
