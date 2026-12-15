'use client';

import { Check, Settings2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface ViewSection {
  title: string;
  options: { value: string | null; label: string }[];
  value: string | null;
  onChange: (value: string | null) => void;
}

export function ViewMenu({ sections }: { sections: ViewSection[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const filtered = sections.some((section) => section.value !== null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div
      className="relative"
      ref={root}
    >
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        className="border-border bg-surface hover:bg-subtle flex h-8 items-center gap-1.5 rounded-[10px] border px-2.5 text-sm font-medium"
        onClick={() => setOpen(!open)}
        ref={button}
        type="button"
      >
        <Settings2
          aria-hidden
          className="size-4"
        />
        View
        {
          filtered ? (
            <span
              aria-label="filtered"
              className="bg-primary size-1.5 rounded-full"
            />
          ) : null
        }
      </button>
      {
        open ? (
          <div
            className="border-border bg-surface divide-border absolute right-0 z-20 mt-1 w-52 divide-y rounded-[10px] border shadow-lg"
            role="menu"
          >
            {
              sections.map((section) => (
                <div
                  className="p-1"
                  key={section.title}
                >
                  <p className="text-muted px-2 py-1.5 text-xs font-medium">
                    {section.title}
                  </p>
                  {
                    section.options.map((option) => {
                      const selected = option.value === section.value;

                      return (
                        <button
                          aria-checked={selected}
                          className="hover:bg-subtle flex h-8 w-full items-center justify-between rounded-lg px-2 text-left text-sm"
                          key={option.label}
                          onClick={
                            () => {
                              section.onChange(option.value);
                              setOpen(false);
                            }
                          }
                          role="menuitemradio"
                          type="button"
                        >
                          <span className="truncate">{option.label}</span>
                          {
                            selected ? (
                              <Check
                                aria-hidden
                                className="size-4 shrink-0"
                              />
                            ) : null
                          }
                        </button>
                      );
                    })
                  }
                </div>
              ))
            }
          </div>
        ) : null
      }
    </div>
  );
}
