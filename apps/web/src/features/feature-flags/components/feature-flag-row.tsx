import type { FeatureFlag } from '@/features/feature-flags/model/feature-flag';

export function FeatureFlagRow({
  flag,
  pending,
  error,
  onToggle,
}: {
  flag: FeatureFlag;
  pending: boolean;
  error: boolean;
  onToggle: (enabled: boolean) => void;
}) {
  const {
    key,
    description,
    type,
    owner,
    apps,
    enabled,
    adjustable,
    expectedRemovalDate,
  } = flag;
  const label = enabled ? 'Turn off' : 'Turn on';
  const state = enabled ? 'On' : 'Off';
  const source = adjustable ? 'saved' : 'environment';
  const details = `${state} · ${source} · ${type} · ${owner} · ${apps.join(', ')} · ${expectedRemovalDate ?? 'permanent'}`;
  const errorMessage = error ? 'Could not update this flag.' : null;

  return (
    <article className="grid gap-2 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex items-start justify-between gap-4">
        <div className="grid gap-1">
          <h3 className="font-medium">{key}</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">
            {description}
          </p>
        </div>

        {
          adjustable ? (
            <button
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-900 disabled:opacity-50 dark:border-neutral-600 dark:bg-neutral-100"
              disabled={pending}
              onClick={() => onToggle(!enabled)}
              type="button"
            >
              {pending ? 'Saving…' : label}
            </button>
          ) : null
        }
      </div>

      <p className="text-xs text-neutral-500">{details}</p>

      {
        errorMessage ? (
          <p className="text-sm text-red-500">{errorMessage}</p>
        ) : null
      }
    </article>
  );
}
