'use client';

import { useState, type FormEvent } from 'react';
import { callbackUrl } from '@/features/auth/callback-url';
import { emailPasswordCopy } from '@/features/auth/constants';
import { authClient } from '@/shared/auth/auth-client';

type Mode = 'sign-in' | 'sign-up';

const fieldClassName =
  'rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 dark:border-neutral-600 dark:bg-neutral-100';

export function EmailPasswordSignIn() {
  const [mode, setMode] = useState<Mode>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const signingUp = mode === 'sign-up';
  const submitLabel = pending
    ? emailPasswordCopy.waiting
    : signingUp
      ? emailPasswordCopy.createAccount
      : emailPasswordCopy.emailSignIn;
  const switchLabel = signingUp
    ? emailPasswordCopy.switchToSignIn
    : emailPasswordCopy.switchToSignUp;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const destination = callbackUrl();
    const result = signingUp
      ? await authClient.signUp.email({
          name,
          email,
          password,
          callbackURL: destination,
        })
      : await authClient.signIn.email({
          email,
          password,
          callbackURL: destination,
        });

    if (result.error) {
      setError(result.error.message ?? emailPasswordCopy.failed);
      setPending(false);

      return;
    }

    if (signingUp) {
      window.location.assign(destination);
    }
  }

  function switchMode() {
    setMode(signingUp ? 'sign-in' : 'sign-up');
    setError(null);
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => void submit(event)}
    >
      <p className="text-sm text-neutral-600">
        {emailPasswordCopy.developmentOnly}
      </p>
      {
        signingUp ? (
          <label className="grid gap-1 text-sm">
            {emailPasswordCopy.name}
            <input
              autoComplete="name"
              className={fieldClassName}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
        ) : null
      }
      <label className="grid gap-1 text-sm">
        {emailPasswordCopy.email}
        <input
          autoComplete="email"
          className={fieldClassName}
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>
      <label className="grid gap-1 text-sm">
        {emailPasswordCopy.password}
        <input
          autoComplete={signingUp ? 'new-password' : 'current-password'}
          className={fieldClassName}
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
      </label>
      <button
        className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 disabled:opacity-50 dark:border-neutral-600 dark:bg-neutral-100"
        disabled={pending}
        type="submit"
      >
        {submitLabel}
      </button>
      <button
        className="text-left text-sm text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-300"
        onClick={switchMode}
        type="button"
      >
        {switchLabel}
      </button>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
    </form>
  );
}
