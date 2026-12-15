import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';

const base =
  'inline-flex min-h-11 md:min-h-8 items-center justify-center gap-1.5 rounded-[10px] px-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0';

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-border bg-surface text-ink hover:bg-sidebar',
  quiet: 'text-primary hover:bg-decision',
  danger:
    'border border-critical/30 bg-surface text-critical hover:bg-critical-soft',
};

export function buttonClass(variant: Variant = 'secondary'): string {
  return `${base} ${variants[variant]}`;
}

export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`${buttonClass(variant)} ${className}`}
      type="button"
      {...props}
    />
  );
}

export function LinkButton({
  href,
  variant = 'secondary',
  children,
}: {
  href: string;
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <Link
      className={buttonClass(variant)}
      href={href}
    >
      {children}
    </Link>
  );
}
