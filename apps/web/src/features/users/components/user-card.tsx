import type { User } from '@/features/users/model/user';

export function UserCard({ user }: { user: User }) {
  const { name, email, role } = user;

  return (
    <article className="rounded-lg border border-neutral-800 p-4">
      <h3 className="font-medium">{name}</h3>
      <p className="text-sm text-neutral-400">{email}</p>
      <p className="mt-2 text-xs tracking-wide text-neutral-500 uppercase">
        {role}
      </p>
    </article>
  );
}
