import type { ReactNode } from 'react';

// Desktop frame — fakes a browser window so the layout context is consistent
// with the mobile preview. Width is the real writing canvas width.
export function DesktopFrame({ children }: { children: ReactNode }) {
  return (
    <div className="desktop-frame">
      <div className="desktop-frame__chrome">
        <div className="desktop-frame__dots">
          <span data-c="r" />
          <span data-c="y" />
          <span data-c="g" />
        </div>
        <div className="desktop-frame__url">studio.yourplatform.app/posts/new</div>
      </div>
      <div className="desktop-frame__viewport">{children}</div>
    </div>
  );
}
