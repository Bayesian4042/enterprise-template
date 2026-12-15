import type { ReactNode } from 'react';

export function StateMessage({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      className="mx-auto grid max-w-md justify-items-center gap-2 px-6 py-20 text-center"
      role="status"
    >
      <p className="text-lg font-semibold">{title}</p>
      {children ? <p className="text-muted">{children}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`bg-sidebar animate-pulse rounded-md ${className}`}
    />
  );
}
