import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SidebarToggle } from '@/features/workspace/components/workspace-shell';

export interface Crumb {
  label: string;
  href?: string;
  icon?: ReactNode;
}

export interface Tab {
  label: string;
  href: string;
  active: boolean;
  count?: number;
}

export function PageHeader({ title }: { title: string }) {
  return (
    <header className="border-border bg-surface/95 sticky top-0 z-10 flex h-[53px] items-center gap-3 border-b px-4 backdrop-blur">
      <SidebarToggle />
      <span
        aria-hidden
        className="bg-border h-4 w-px"
      />
      <h1 className="truncate text-sm font-medium">{title}</h1>
    </header>
  );
}

export function PageNav({ crumbs, tabs }: { crumbs: Crumb[]; tabs?: Tab[] }) {
  return (
    <div className="border-border border-b px-4">
      <nav
        aria-label="Breadcrumb"
        className="flex h-11 items-center"
      >
        <ol className="flex min-w-0 items-center gap-1 text-sm">
          {
            crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;

              return (
                <li
                  className="flex min-w-0 items-center gap-1"
                  key={crumb.label}
                >
                  {
                    crumb.href && !last ? (
                      <Link
                        className="text-muted hover:text-ink flex items-center gap-1.5 truncate"
                        href={crumb.href}
                      >
                        {crumb.icon}
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={last ? 'page' : undefined}
                        className="flex items-center gap-1.5 truncate font-medium"
                      >
                        {crumb.icon}
                        {crumb.label}
                      </span>
                    )
                  }
                  {
                    last ? null : (
                      <ChevronRight
                        aria-hidden
                        className="text-muted size-3.5 shrink-0"
                      />
                    )
                  }
                </li>
              );
            })
          }
        </ol>
      </nav>

      {
        tabs ? (
          <nav
            aria-label="Project sections"
            className="-mb-px flex gap-1 overflow-x-auto"
          >
            {
              tabs.map((tab) => (
                <Link
                  aria-current={tab.active ? 'page' : undefined}
                  className={
                    `flex min-h-11 items-center gap-1.5 border-b-2 px-3 text-sm md:min-h-10 ${tab.active ? 'border-ink text-ink font-medium' : 'text-muted hover:text-ink border-transparent'}`
                  }
                  href={tab.href}
                  key={tab.href}
                >
                  {tab.label}
                  {
                    tab.count ? (
                      <span className="bg-sidebar text-muted rounded-full px-1.5 text-xs">
                        {tab.count}
                      </span>
                    ) : null
                  }
                </Link>
              ))
            }
          </nav>
        ) : null
      }
    </div>
  );
}
