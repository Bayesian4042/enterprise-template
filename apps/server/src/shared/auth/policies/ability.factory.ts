import { Injectable } from '@nestjs/common';
import { defineAbility, type AbilityUser, type AppAbility } from '@repo/authz';

export type { Action, AppAbility } from '@repo/authz';

@Injectable()
export class AbilityFactory {
  createFor(user: AbilityUser): AppAbility {
    return defineAbility(user);
  }
}
