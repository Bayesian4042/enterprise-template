'use client';

import { ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';

export function ProjectGroup({
  label,
  count,
  note,
  href,
  defaultOpen,
  children,
}: {
  label: string;
  count: number;
  note?: string;
  href?: string;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className="pb-2"
      role="rowgroup"
    >
      <div className="bg-surface sticky top-13.25 z-5 mx-2 flex h-9 items-center gap-2 px-1 py-1.5">
        <button
          aria-expanded={open}
          className="hover:bg-subtle flex h-7 min-w-0 items-center gap-2 rounded-lg pr-2 pl-1"
          onClick={() => setOpen(!open)}
          type="button"
        >
          <ChevronDown
            aria-hidden
            className={
              `text-muted size-3.5 shrink-0 transition-transform ${open ? '' : '-rotate-90'}`
            }
          />
          <span className="truncate text-sm font-semibold">{label}</span>
          <span className="text-muted text-xs">{count}</span>
        </button>
        {
          note ? (
            <span className="text-muted ml-auto hidden truncate text-xs sm:block">
              {note}
            </span>
          ) : null
        }
        {
          href ? (
            <Link
              className="text-muted hover:text-ink ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-xs"
              href={href}
            >
              Open account
              <ArrowRight
                aria-hidden
                className="size-3.5"
              />
            </Link>
          ) : null
        }
      </div>
      {
        open ? (
          <div className="border-border divide-border mx-4 divide-y rounded-[10px] border">
            {children}
          </div>
        ) : null
      }
    </div>
  );
}
