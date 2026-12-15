import Link from 'next/link';

const destinations = [
  {
    href: '/accounts',
    title: 'Accounts',
    description: 'Clients handed over to delivery.',
  },
  {
    href: '/projects',
    title: 'Projects',
    description: 'Work in flight, and what needs a decision.',
  },
  {
    href: '/team',
    title: 'Team',
    description: 'People in the workspace.',
  },
] as const;

export function WorkspaceDestinations() {
  return (
    <section className="grid gap-3">
      <h2 className="text-sm font-medium">Workspace</h2>
      <ul className="grid gap-3 md:grid-cols-3">
        {
          destinations.map((destination) => (
            <li key={destination.href}>
              <DestinationCard
                description={destination.description}
                href={destination.href}
                title={destination.title}
              />
            </li>
          ))
        }
      </ul>
    </section>
  );
}

function DestinationCard({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      className="grid h-full min-h-28 gap-2 rounded-xl border border-neutral-200 p-4 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400 dark:border-neutral-800 dark:hover:bg-neutral-900"
      href={href}
    >
      <span className="text-sm font-medium">{title}</span>
      <span className="text-sm text-neutral-600 dark:text-neutral-300">
        {description}
      </span>
    </Link>
  );
}
