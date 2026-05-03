import type { ReactNode } from 'react';

// Phone frame — purely visual chrome around the editor so the
// designer/manager can see how the experience reads on a 375pt screen.
export function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mobile-frame">
      <div className="mobile-frame__device">
        <div className="mobile-frame__notch" aria-hidden />
        <div className="mobile-frame__statusbar" aria-hidden>
          <span>9:41</span>
          <span className="mobile-frame__statusbar-icons">●●●●● 􀙇 􀛨</span>
        </div>
        <div className="mobile-frame__screen">{children}</div>
        <div className="mobile-frame__home" aria-hidden />
      </div>
    </div>
  );
}
