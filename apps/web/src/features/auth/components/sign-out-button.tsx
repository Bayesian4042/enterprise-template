'use client';

import { useRouter } from 'next/navigation';
import { authClient } from '@/shared/auth/auth-client';

export function SignOutButton() {
  const router = useRouter();

  function signOut() {
    void authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push('/login');
          router.refresh();
        },
      },
    });
  }

  return (
    <button
      className="text-sm text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-300"
      onClick={signOut}
      type="button"
    >
      Sign out
    </button>
  );
}
