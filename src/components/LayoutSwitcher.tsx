'use client';

export type LayoutMode = 'desktop' | 'mobile';

export function LayoutSwitcher({
  mode,
  onChange,
}: {
  mode: LayoutMode;
  onChange: (mode: LayoutMode) => void;
}) {
  return (
    <div className="layout-switcher" role="tablist" aria-label="Preview layout">
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'desktop'}
        data-active={mode === 'desktop'}
        onClick={() => onChange('desktop')}
      >
        <DesktopIcon />
        <span>Desktop</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'mobile'}
        data-active={mode === 'mobile'}
        onClick={() => onChange('mobile')}
      >
        <MobileIcon />
        <span>Mobile</span>
      </button>
    </div>
  );
}

function DesktopIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </svg>
  );
}
function MobileIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="2" width="12" height="20" rx="2" />
      <path d="M11 18h2" />
    </svg>
  );
}
