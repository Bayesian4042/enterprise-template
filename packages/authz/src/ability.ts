import {
  AbilityBuilder,
  createMongoAbility,
  subject,
  type ForcedSubject,
  type MongoAbility,
} from '@casl/ability';
import type { Role } from './roles.js';

export type Action = 'manage' | 'create' | 'read' | 'update' | 'delete';

export type UserSubject = ForcedSubject<'User'> & { id: string };

export type AppSubject = 'User' | UserSubject | 'FeatureFlag' | 'all';

export type AppAbility = MongoAbility<[Action, AppSubject]>;

export type AbilityUser = {
  id: string;
  role: Role;
};

export function defineAbility(user: AbilityUser): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  if (user.role === 'admin') {
    can('manage', 'all');

    return build();
  }

  can('read', 'User', { id: user.id });
  can('update', 'User', ['name', 'image'], { id: user.id });
  can('read', 'FeatureFlag');

  return build();
}

export { subject };
