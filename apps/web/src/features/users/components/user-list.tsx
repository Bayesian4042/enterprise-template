import { UserCard } from '@/features/users/components/user-card';
import type { User } from '@/features/users/model/user';

export function UserList({ users }: { users: User[] }) {
  if (users.length === 0) {
    return <p className="text-sm text-neutral-400">No users yet.</p>;
  }

  return (
    <ul className="grid gap-3">
      {
        users.map((user) => (
          <li key={user.id}>
            <UserCard user={user} />
          </li>
        ))
      }
    </ul>
  );
}
