export type Tone = 'positive' | 'caution' | 'critical' | 'neutral' | 'primary';

const tones: Record<Tone, string> = {
  positive: 'bg-positive-soft text-positive',
  caution: 'bg-caution-soft text-caution',
  critical: 'bg-critical-soft text-critical',
  neutral: 'bg-sidebar text-muted',
  primary: 'bg-decision text-primary',
};

const dots: Record<Tone, string> = {
  positive: 'bg-positive',
  caution: 'bg-caution',
  critical: 'bg-critical',
  neutral: 'bg-muted',
  primary: 'bg-primary',
};

export function StatusBadge({ tone, label }: { tone: Tone; label: string }) {
  return (
    <span
      className={
        `inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`
      }
    >
      <span
        aria-hidden
        className={`size-1.5 rounded-full ${dots[tone]}`}
      />
      {label}
    </span>
  );
}
