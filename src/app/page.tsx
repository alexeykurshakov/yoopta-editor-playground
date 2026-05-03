'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { MobileFrame } from '@/components/MobileFrame';
import { DesktopFrame } from '@/components/DesktopFrame';
import { LayoutSwitcher, type LayoutMode } from '@/components/LayoutSwitcher';

// Slate (Yoopta's underlying engine) injects DOM attributes that don't
// survive SSR cleanly. Render the editor client-only.
const PostEditor = dynamic(() => import('@/components/PostEditor.client'), {
  ssr: false,
  loading: () => <div className="post-editor__loading">Loading editor…</div>,
});

const MODE_KEY = 'yoopta-playground:mode-v1';

export default function PlaygroundPage() {
  const [mode, setMode] = useState<LayoutMode>('desktop');
  const [hydrated, setHydrated] = useState(false);

  // Read persisted mode after hydration to avoid SSR mismatch
  useEffect(() => {
    const saved = window.localStorage.getItem(MODE_KEY) as LayoutMode | null;
    if (saved === 'mobile' || saved === 'desktop') setMode(saved);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(MODE_KEY, mode);
  }, [mode, hydrated]);

  return (
    <main className="page">
      <header className="page__topbar">
        <div className="page__brand">
          <span className="page__brand-mark" aria-hidden>◆</span>
          <span>Yoopta Playground</span>
          <span className="page__brand-sub">Post creation UX</span>
        </div>
        <LayoutSwitcher mode={mode} onChange={setMode} />
        <div className="page__hint">Drafts auto-save · Refresh-safe</div>
      </header>

      <section className="page__stage" data-mode={mode}>
        {mode === 'desktop' ? (
          <DesktopFrame>
            {/* key forces a fresh editor instance per layout change so the
                themed UI re-measures floating positions correctly */}
            <PostEditor key="desktop" width={720} instanceId="desktop" />
          </DesktopFrame>
        ) : (
          <MobileFrame>
            <PostEditor key="mobile" width="100%" compact instanceId="mobile" />
          </MobileFrame>
        )}
      </section>
    </main>
  );
}
