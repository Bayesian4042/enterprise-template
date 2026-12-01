import { Injectable } from '@nestjs/common';
import {
  AbilityBuilder,
  createMongoAbility,
  ForcedSubject,
  MongoAbility,
} from '@casl/ability';
import type { AuthUser } from '@/shared/auth/auth-user.js';

export type Action = 'manage' | 'create' | 'read' | 'update' | 'delete';

type UserSubject = ForcedSubject<'User'> & { id: string };

export type AppAbility = MongoAbility<
  [Action, 'User' | UserSubject | 'FeatureFlag' | 'all']
>;

@Injectable()
export class AbilityFactory {
  createFor(user: AuthUser): AppAbility {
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
}
