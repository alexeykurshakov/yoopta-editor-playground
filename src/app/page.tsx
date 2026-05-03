'use client';

import { useEffect, useState } from 'react';
import { PostEditor } from '@/components/PostEditor';
import { MobileFrame } from '@/components/MobileFrame';
import { DesktopFrame } from '@/components/DesktopFrame';
import { LayoutSwitcher, type LayoutMode } from '@/components/LayoutSwitcher';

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
