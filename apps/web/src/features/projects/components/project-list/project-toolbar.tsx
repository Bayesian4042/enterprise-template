'use client';

import { LayoutList, OctagonAlert, Search, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  hrefFor,
  type ProjectGrouping,
  type ProjectView,
} from '@/features/projects/components/project-list/project-list.utils';
import { ViewMenu } from '@/shared/components/view-menu';

const VIEWS = [
  { key: 'all', label: 'All', icon: LayoutList },
  { key: 'mine', label: 'Mine', icon: UserRound },
  { key: 'attention', label: 'Needs attention', icon: OctagonAlert },
] as const;

// Stage is the default, so it maps to "no value" in the menu.
const GROUP_OPTIONS = [
  { value: null, label: 'Stage' },
  { value: 'lead', label: 'Project manager' },
  { value: 'account', label: 'Account' },
  { value: 'health', label: 'Health' },
];

export function ProjectToolbar({
  summary,
  query,
  onQueryChange,
  view,
  grouping,
  onGroupingChange,
}: {
  summary: string;
  query: string;
  onQueryChange: (query: string) => void;
  view: ProjectView;
  grouping: ProjectGrouping;
  onGroupingChange: (grouping: ProjectGrouping) => void;
}) {
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;

      if (
        event.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) &&
        !target.isContentEditable
      ) {
        event.preventDefault();
        search.current?.focus();
      }
    };

    window.addEventListener('keydown', focusSearch);

    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  return (
    <div className="border-border flex min-h-[60px] flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
      <p className="text-muted text-sm">{summary}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <label className="border-border focus-within:border-focus flex h-8 w-full items-center gap-1.5 rounded-[10px] border px-2.5 sm:w-52">
          <Search
            aria-hidden
            className="text-muted size-4 shrink-0"
          />
          <span className="sr-only">Search projects</span>
          <input
            className="placeholder:text-muted min-w-0 flex-1 bg-transparent text-sm outline-none"
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search"
            ref={search}
            type="search"
            value={query}
          />
          <kbd className="text-muted border-border hidden rounded border px-1 text-[10px] sm:block">
            /
          </kbd>
        </label>
        <nav
          aria-label="Project views"
          className="bg-subtle flex gap-0.5 rounded-[10px] p-0.5"
        >
          {
            VIEWS.map(({ key, label, icon: Icon }) => {
              const active = key === view;

              return (
                <Link
                  aria-current={active ? 'page' : undefined}
                  className={
                    `flex h-8 items-center gap-1 rounded-[10px] px-2.5 text-xs font-medium ${active ? 'bg-primary text-white' : 'text-ink hover:bg-sidebar'}`
                  }
                  href={hrefFor(key, grouping)}
                  key={key}
                  scroll={false}
                >
                  <Icon
                    aria-hidden
                    className="size-3.5"
                  />
                  {label}
                </Link>
              );
            })
          }
        </nav>
        <ViewMenu
          sections={
            [
              {
                title: 'Group by',
                options: GROUP_OPTIONS,
                value: grouping === 'stage' ? null : grouping,
                onChange: (value) =>
                  onGroupingChange(
                    (value as ProjectGrouping | null) ?? 'stage',
                  ),
              },
            ]
          }
        />
      </div>
    </div>
  );
}
