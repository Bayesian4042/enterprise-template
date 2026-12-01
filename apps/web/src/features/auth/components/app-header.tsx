import Link from 'next/link';
import { SignOutButton } from '@/features/auth/components/sign-out-button';

export function AppHeader({ showFlags }: { showFlags: boolean }) {
  return (
    <header className="flex items-center justify-end gap-4 border-b border-neutral-200 px-6 py-3 dark:border-neutral-800">
      {
        showFlags ? (
          <Link
            className="text-sm text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-300"
            href="/admin/feature-flags"
          >
            Feature flags
          </Link>
        ) : null
      }
      <SignOutButton />
    </header>
  );
}
