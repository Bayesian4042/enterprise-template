import { subject } from '@casl/ability';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

const member: AuthUser = {
  id: 'u1',
  email: 'member@example.com',
  name: 'Member',
  role: 'user',
};
const admin: AuthUser = {
  id: 'a1',
  email: 'admin@example.com',
  name: 'Admin',
  role: 'admin',
};

describe('AbilityFactory', () => {
  const factory = new AbilityFactory();

  it('lets a user read their own account but not someone else’s', () => {
    const ability = factory.createFor(member);

    expect(ability.can('read', subject('User', { id: 'u1' }))).toBe(true);
    expect(ability.can('read', subject('User', { id: 'u2' }))).toBe(false);
  });

  it('lets a user update their name but not their role', () => {
    const ability = factory.createFor(member);
    const self = subject('User', { id: 'u1' });

    expect(ability.can('update', self, 'name')).toBe(true);
    expect(ability.can('update', self, 'role')).toBe(false);
  });

  it('does not let a user manage users', () => {
    expect(factory.createFor(member).can('manage', 'User')).toBe(false);
  });

  it('lets a user read feature flags but not change them', () => {
    const ability = factory.createFor(member);

    expect(ability.can('read', 'FeatureFlag')).toBe(true);
    expect(ability.can('update', 'FeatureFlag')).toBe(false);
  });

  it('lets an admin do anything', () => {
    const ability = factory.createFor(admin);

    expect(ability.can('manage', 'User')).toBe(true);
    expect(ability.can('update', subject('User', { id: 'u2' }), 'role')).toBe(
      true,
    );
  });
});
