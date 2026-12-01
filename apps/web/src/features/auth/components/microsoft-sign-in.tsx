'use client';

import { useState } from 'react';
import { callbackUrl } from '@/features/auth/callback-url';
import { microsoftSignInCopy } from '@/features/auth/constants';
import { authClient } from '@/shared/auth/auth-client';

export function MicrosoftSignIn() {
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setError(null);

    const { error: signInError } = await authClient.signIn.social({
      provider: 'microsoft',
      callbackURL: callbackUrl(),
    });

    if (signInError) {
      setError(signInError.message ?? microsoftSignInCopy.failed);
    }
  }

  return (
    <div className="grid gap-3">
      <button
        className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 dark:border-neutral-600 dark:bg-neutral-100"
        onClick={() => void signIn()}
        type="button"
      >
        {microsoftSignInCopy.button}
      </button>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
    </div>
  );
}
