'use client';

import { useEffect, useRef, useState } from 'react';
import type { PluginDef } from '@/components/PostEditor';

export type PluginsPopoverProps = {
  plugins: PluginDef[];
  /** ids currently enabled (excluding `required` ones, which are always on). */
  enabledIds: ReadonlySet<string>;
  onChange: (next: ReadonlySet<string>) => void;
};

/**
 * Header button that opens a small popover listing every plugin with a
 * checkbox. Kept dependency-free — `<details>` and a `useEffect` outside-click
 * handler are enough for a playground UI.
 */
export function PluginsPopover({ plugins, enabledIds, onChange }: PluginsPopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Click-outside / Escape to close
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggleable = plugins.filter((p) => !p.required);
  const enabledCount = toggleable.filter((p) => enabledIds.has(p.id)).length;

  function setAll(value: boolean) {
    if (value) {
      onChange(new Set(toggleable.map((p) => p.id)));
    } else {
      onChange(new Set());
    }
  }

  function toggleOne(id: string) {
    const next = new Set(enabledIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  }

  return (
    <div className="plugins-popover" ref={ref}>
      <button
        type="button"
        className="plugins-popover__trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <PuzzleIcon />
        <span>Plugins</span>
        <span className="plugins-popover__count">
          {enabledCount}/{toggleable.length}
        </span>
      </button>

      {open && (
        <div className="plugins-popover__panel" role="dialog" aria-label="Plugin toggles">
          <div className="plugins-popover__header">
            <span>Active plugins</span>
            <div className="plugins-popover__bulk">
              <button type="button" onClick={() => setAll(true)}>All</button>
              <span aria-hidden>·</span>
              <button type="button" onClick={() => setAll(false)}>None</button>
            </div>
          </div>
          <ul className="plugins-popover__list">
            {toggleable.map((p) => {
              const checked = enabledIds.has(p.id);
              return (
                <li key={p.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOne(p.id)}
                    />
                    <span>{p.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="plugins-popover__footer">
            Paragraph is always on.
          </div>
        </div>
      )}
    </div>
  );
}

function PuzzleIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.611a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.707l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z" />
    </svg>
  );
}
