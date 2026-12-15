import { CircleCheck } from 'lucide-react';

const RADIUS = 5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ProgressRing({ value }: { value: number }) {
  const done = value >= 100;
  const dash = (Math.min(100, Math.max(0, value)) / 100) * CIRCUMFERENCE;

  return (
    <span className="tabular inline-flex items-center gap-1.5 text-sm">
      {
        done ? (
          <CircleCheck
            aria-hidden
            className="text-positive size-3.5"
          />
        ) : (
          <svg
            aria-hidden
            className="size-3.5 -rotate-90"
            viewBox="0 0 14 14"
          >
            <circle
              className="stroke-border"
              cx="7"
              cy="7"
              fill="none"
              r={RADIUS}
              strokeWidth="2"
            />
            {
              dash > 0 ? (
                <circle
                  className="stroke-caution"
                  cx="7"
                  cy="7"
                  fill="none"
                  r={RADIUS}
                  strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
                  strokeLinecap="round"
                  strokeWidth="2"
                />
              ) : null
            }
          </svg>
        )
      }
      {value}%
    </span>
  );
}
