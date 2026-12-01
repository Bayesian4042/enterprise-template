import { FeatureFlagAdminContainer } from '@/features/feature-flags';

export default function FeatureFlagsPage() {
  const title = 'Feature flags';
  const summary =
    'Turn a flag on for every app that reads it. A flag with no saved state stays off.';

  return (
    <main className="mx-auto grid max-w-2xl gap-6 p-8">
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          {summary}
        </p>
      </div>

      <FeatureFlagAdminContainer />
    </main>
  );
}
