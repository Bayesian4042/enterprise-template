import { percent } from '@/shared/format';

export function MarginCell({
  marginBp,
  targetMarginBp,
  estimate = false,
}: {
  marginBp: number | null;
  targetMarginBp: number | null;
  estimate?: boolean;
}) {
  if (marginBp === null) {
    return (
      <span
        className="text-muted hidden text-sm md:block"
        role="cell"
      >
        —
      </span>
    );
  }

  const below = targetMarginBp !== null && marginBp < targetMarginBp;
  const value = percent(Math.round(marginBp / 100) * 100);

  return (
    <span
      className={
        `tabular hidden text-sm md:block ${below ? 'text-critical font-medium' : estimate ? 'text-muted' : ''}`
      }
      role="cell"
      title={
        targetMarginBp === null
          ? undefined
          : `${estimate ? 'Estimated' : 'Forecast'} ${value}, target ${percent(targetMarginBp)}`
      }
    >
      {estimate ? `(${value})` : value}
      {below ? <span className="sr-only"> below target</span> : null}
    </span>
  );
}
