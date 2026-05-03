'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ALL_PLUGINS } from '@/components/PostEditor';
import { PluginsPopover } from '@/components/PluginsPopover';
import { clearDraft } from '@/lib/storage';

// Slate (Yoopta's underlying engine) injects DOM attributes that don't
// survive SSR cleanly. Render the editor client-only.
const PostEditor = dynamic(() => import('@/components/PostEditor.client'), {
  ssr: false,
  loading: () => <div className="post-editor__loading">Loading editor…</div>,
});

const PLUGINS_KEY = 'yoopta-playground:plugins-v1';

// All toggleable plugins start enabled by default.
const DEFAULT_ENABLED_IDS = new Set(
  ALL_PLUGINS.filter((p) => !p.required).map((p) => p.id),
);

function loadEnabled(): Set<string> {
  if (typeof window === 'undefined') return new Set(DEFAULT_ENABLED_IDS);
  try {
    const raw = window.localStorage.getItem(PLUGINS_KEY);
    if (!raw) return new Set(DEFAULT_ENABLED_IDS);
    const ids = JSON.parse(raw) as string[];
    if (!Array.isArray(ids)) return new Set(DEFAULT_ENABLED_IDS);
    return new Set(ids);
  } catch {
    return new Set(DEFAULT_ENABLED_IDS);
  }
}

export default function PlaygroundPage() {
  // Server render uses defaults; client reads persisted set after mount.
  const [enabled, setEnabled] = useState<Set<string>>(DEFAULT_ENABLED_IDS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setEnabled(loadEnabled());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(PLUGINS_KEY, JSON.stringify([...enabled]));
  }, [enabled, hydrated]);

  // Re-key the editor so plugin set changes recreate the editor instance.
  const editorKey = [...enabled].sort().join('|');

  const onPluginsChange = useCallback((next: ReadonlySet<string>) => {
    setEnabled(new Set(next));
  }, []);

  const onReset = () => {
    clearDraft();
    window.localStorage.removeItem(PLUGINS_KEY);
    window.location.reload();
  };

  return (
    <main className="page">
      <header className="page__topbar">
        <span className="page__brand">Yoopta Playground</span>
        <div className="page__actions">
          <PluginsPopover
            plugins={ALL_PLUGINS}
            enabledIds={enabled}
            onChange={onPluginsChange}
          />
          <button
            type="button"
            className="page__reset"
            onClick={onReset}
            title="Clear draft and plugin selection"
          >
            Reset
          </button>
        </div>
      </header>

      <section className="page__content">
        <PostEditor key={editorKey} enabledPluginIds={enabled} />
      </section>
    </main>
  );
}
