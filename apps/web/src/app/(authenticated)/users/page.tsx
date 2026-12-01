import { CurrentUserContainer, UserListContainer } from '@/features/users';

export default function UsersPage() {
  return (
    <main className="mx-auto grid max-w-2xl gap-8 p-8">
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">You</h2>
        <CurrentUserContainer />
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">All users</h2>
        <UserListContainer />
      </section>
    </main>
  );
}
