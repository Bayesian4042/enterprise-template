import { isEnabledForEnv } from '@repo/flags';
import type { Metadata } from 'next';
import {
  EmailPasswordSignIn,
  MicrosoftSignIn,
  loginPageCopy,
} from '@/features/auth';

export const metadata: Metadata = {
  title: loginPageCopy.title,
};

export default function LoginPage() {
  const emailPassword = isEnabledForEnv(
    'DEV_EMAIL_PASSWORD',
    process.env.NODE_ENV,
  );
  const intro = emailPassword
    ? loginPageCopy.withEmailPassword
    : loginPageCopy.microsoftOnly;

  return (
    <main className="mx-auto grid min-h-screen max-w-sm place-items-center p-8">
      <div className="grid w-full gap-6">
        <div className="grid gap-2">
          <h1 className="text-2xl font-semibold">{loginPageCopy.title}</h1>
          <p className="text-sm text-neutral-600">{intro}</p>
        </div>

        <MicrosoftSignIn />

        {emailPassword ? <EmailPasswordSignIn /> : null}
      </div>
    </main>
  );
}
