import Link from 'next/link';

const COLOURS = [
  'bg-blue-600',
  'bg-emerald-600',
  'bg-orange-600',
  'bg-rose-600',
  'bg-violet-600',
  'bg-teal-600',
];

function colourFor(id: string) {
  const hash = [...id].reduce(
    (value, char) => (value * 31 + char.charCodeAt(0)) >>> 0,
    7,
  );

  return COLOURS[hash % COLOURS.length]!;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);

  return `${parts[0]?.charAt(0) ?? ''}${parts.length > 1 ? (parts.at(-1)?.charAt(0) ?? '') : ''}`.toUpperCase();
}

export function Avatar({
  id,
  name,
  size = 'md',
}: {
  id: string;
  name: string;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'size-5 text-[9px]' : 'size-8 text-[11px]';

  return (
    <span
      aria-hidden
      className={
        `ring-surface grid shrink-0 place-items-center rounded-full font-semibold text-white ring-2 ${box} ${colourFor(id)}`
      }
    >
      {initials(name)}
    </span>
  );
}

export interface StackItem {
  id: string;
  name: string;
  title?: string;
  href?: string;
}

// Overlapping 32px avatars with a "+N" chip once the row runs out of room.
export function AvatarStack({
  items,
  max = 3,
  label,
}: {
  items: StackItem[];
  max?: number;
  label: string;
}) {
  if (items.length === 0) {
    return <span className="text-muted text-xs">—</span>;
  }

  const shown = items.slice(0, max);
  const rest = items.length - shown.length;

  return (
    <span
      aria-label={
        `${label}: ${items.map((item) => item.title ?? item.name).join(', ')}`
      }
      className="flex items-center -space-x-2"
      role="group"
    >
      {
        shown.map((item) =>
          item.href ? (
            <Link
              className="rounded-full transition-transform hover:z-10 hover:-translate-y-0.5"
              href={item.href}
              key={item.id}
              title={item.title ?? item.name}
            >
              <Avatar
                id={item.id}
                name={item.name}
              />
            </Link>
          ) : (
            <span
              key={item.id}
              title={item.title ?? item.name}
            >
              <Avatar
                id={item.id}
                name={item.name}
              />
            </span>
          ))
      }
      {
        rest > 0 ? (
          <span
            aria-hidden
            className="bg-subtle text-muted ring-surface grid size-8 place-items-center rounded-full text-[10px] ring-2"
          >
            +{rest}
          </span>
        ) : null
      }
    </span>
  );
}
