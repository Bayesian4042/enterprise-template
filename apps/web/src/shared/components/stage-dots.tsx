export function StageDots({
  index,
  total,
  label,
  muted = false,
}: {
  index: number;
  total: number;
  label: string;
  muted?: boolean;
}) {
  const fill = muted ? 'bg-muted/60' : 'bg-primary';

  return (
    <span
      aria-label={index > 0 ? `Stage ${index} of ${total}: ${label}` : label}
      className="flex min-w-0 items-center gap-2"
      role="img"
    >
      <span
        aria-hidden
        className="flex shrink-0 gap-0.5"
      >
        {
          Array.from({ length: total }, (_, position) => (
            <span
              className={
                `size-1.5 rounded-full ${position < index ? fill : 'bg-border'}`
              }
              key={position}
            />
          ))
        }
      </span>
      <span className="text-muted truncate text-sm">{label}</span>
    </span>
  );
}
