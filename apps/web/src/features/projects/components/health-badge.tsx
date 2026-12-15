import { Minus, OctagonAlert, Triangle, TriangleAlert } from 'lucide-react';
import type { Health } from '@/features/projects/model/project';

const HEALTH: Record<
  Health,
  { label: string; className: string; icon: typeof Minus }
> = {
  blocked: {
    label: 'Blocked',
    className: 'text-critical',
    icon: OctagonAlert,
  },
  at_risk: { label: 'At risk', className: 'text-caution', icon: TriangleAlert },
  on_track: { label: 'On track', className: 'text-positive', icon: Triangle },
  no_update: { label: 'No update', className: 'text-muted', icon: Minus },
};

export function HealthBadge({ health }: { health: Health }) {
  const { label, className, icon: Icon } = HEALTH[health];

  return (
    <span
      className={
        `inline-flex items-center gap-1.5 text-sm whitespace-nowrap ${className}`
      }
    >
      <Icon
        aria-hidden
        className={`size-3.5 ${health === 'on_track' ? 'rotate-180' : ''}`}
      />
      {label}
    </span>
  );
}
