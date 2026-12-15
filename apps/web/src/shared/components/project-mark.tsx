import { Box } from 'lucide-react';

const PALETTE = [
  { tile: 'bg-blue-500/10 text-blue-600', solid: 'bg-blue-600' },
  { tile: 'bg-emerald-500/10 text-emerald-600', solid: 'bg-emerald-600' },
  { tile: 'bg-orange-500/10 text-orange-600', solid: 'bg-orange-600' },
  { tile: 'bg-rose-500/10 text-rose-600', solid: 'bg-rose-600' },
  { tile: 'bg-violet-500/10 text-violet-600', solid: 'bg-violet-600' },
  { tile: 'bg-teal-500/10 text-teal-600', solid: 'bg-teal-600' },
];

function colourFor(id: string) {
  const hash = [...id].reduce(
    (value, char) => (value * 31 + char.charCodeAt(0)) >>> 0,
    7,
  );

  return PALETTE[hash % PALETTE.length]!;
}

export function ProjectMark({
  id,
  name,
  variant = 'tile',
  size = 'sm',
}: {
  id: string;
  name: string;
  variant?: 'tile' | 'letter';
  size?: 'sm' | 'lg';
}) {
  const colour = colourFor(id);

  if (variant === 'letter') {
    return (
      <span
        aria-hidden
        className={
          `mark grid size-4 shrink-0 place-items-center rounded-[4px] text-[10px] font-semibold text-white ${colour.solid}`
        }
      >
        {name.charAt(0)}
      </span>
    );
  }

  const box =
    size === 'lg'
      ? 'size-10 rounded-lg [&_svg]:size-5'
      : 'size-5 rounded-lg [&_svg]:size-3.5';

  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center ${box} ${colour.tile}`}
    >
      <Box />
    </span>
  );
}

// Accounts use a letter tile, so they never read as a project.
export function AccountMark({
  id,
  name,
  size = 'sm',
}: {
  id: string;
  name: string;
  size?: 'sm' | 'lg';
}) {
  const box =
    size === 'lg'
      ? 'size-10 rounded-[10px] text-base'
      : 'size-5 rounded-md text-[11px]';

  return (
    <span
      aria-hidden
      className={
        `grid shrink-0 place-items-center font-semibold ${box} ${colourFor(id).tile}`
      }
    >
      {name.charAt(0)}
    </span>
  );
}
