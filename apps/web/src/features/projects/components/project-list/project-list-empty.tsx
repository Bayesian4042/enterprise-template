import Link from 'next/link';
import {
  EMPTY_STATE,
  hrefFor,
  type ProjectGrouping,
  type ProjectView,
} from '@/features/projects/components/project-list/project-list.utils';
import { StateMessage } from '@/shared/components/state-message';

const linkClass = 'text-primary underline-offset-4 hover:underline';

export function ProjectListEmpty({
  query,
  view,
  grouping,
  onClearSearch,
}: {
  query: string;
  view: ProjectView;
  grouping: ProjectGrouping;
  onClearSearch: () => void;
}) {
  if (query) {
    return (
      <StateMessage
        action={
          <button
            className={linkClass}
            onClick={onClearSearch}
            type="button"
          >
            Clear search
          </button>
        }
        title={`Nothing matches “${query}”`}
      >
        Search looks at project, client, code and people.
      </StateMessage>
    );
  }

  const { title, hint } = EMPTY_STATE[view];
  const showAll =
    view === 'all' ? null : (
      <Link
        className={linkClass}
        href={hrefFor('all', grouping)}
      >
        Show all projects
      </Link>
    );

  return (
    <StateMessage
      action={showAll}
      title={title}
    >
      {hint}
    </StateMessage>
  );
}
