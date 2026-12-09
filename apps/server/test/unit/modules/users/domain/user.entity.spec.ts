import { User } from '@/modules/users/domain/user.entity.js';
import { InvalidUserNameError } from '@/modules/users/exception/invalid-user-name.exception.js';

describe('User.changeName', () => {
  const user = new User('u1', 'Member', 'member@example.com', 'user', true);

  it('stores a trimmed name', () => {
    expect(user.changeName('  Ada Lovelace  ').name).toBe('Ada Lovelace');
  });

  it.each(['', '   ', 'a'.repeat(81)])('rejects %j', (name) => {
    expect(() => user.changeName(name)).toThrow(InvalidUserNameError);
  });
});
