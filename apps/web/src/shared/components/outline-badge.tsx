import type { ReactNode } from 'react';

export function OutlineBadge({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className="border-border text-muted inline-flex h-6 items-center gap-1 rounded-md border px-2 text-xs font-medium [&_svg]:size-3">
      {icon}
      {children}
    </span>
  );
}
