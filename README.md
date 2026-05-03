# yoopta-editor-playground

A small Next.js app for the design + product team to experience the
[Yoopta Editor](https://github.com/Darginec05/Yoopta-Editor) UX before
we adopt it as the post-creation editor on our Patreon-like platform.

## What's inside

- **All Yoopta block plugins**: paragraph, headings (H1–H3), blockquote,
  callout, lists (bulleted / numbered / todo), code, link, embed, image,
  video, file, accordion, divider, table.
- **All Yoopta marks**: bold, italic, underline, strike, code, highlight.
- **Floating toolbar**, **slash command menu** (`/`), and **block actions**
  via `@yoopta/ui`.
- **Shadcn theme** via `@yoopta/themes-shadcn` (Notion-like neutral look).
- **Custom Image Gallery plugin** (`src/plugins/ImageGallery`) — multi-image
  upload, 2- or 3-column responsive grid, per-item remove. Yoopta does not
  ship a gallery; this is our spec for what one should feel like.
- **Mobile / Desktop layout switcher** in the top bar, with realistic
  device + browser chrome around the editor.
- **Auto-saving drafts** to `localStorage` (refresh-safe). Use the
  **Reset** button next to the title to wipe and reseed.
- **Mock image / video / file uploader** that returns a blob URL after a
  small delay — no backend needed.

## Run

```bash
npm install --legacy-peer-deps   # required: yoopta peers expect React 18, repo is React 19
npm run dev
# → http://localhost:3000
```

`npm run build` produces an optimized production build (verified passing).

## Tour for designers / managers

1. Click the title and rename your post.
2. Hit Enter, type `/` — try `image`, `image gallery`, `quote`, `callout`,
   `code`, `embed`, `divider`, `table`.
3. Select some text — the floating toolbar appears with marks + link.
4. Hover the left margin of any block — drag handle and `+ button` show up.
5. Click **Mobile** in the top bar to see the same content in a 390pt
   phone frame. Drafts persist between mode switches.

## File map

```
src/
  app/
    page.tsx              ← Top bar + layout switcher + frame
    layout.tsx
    globals.css           ← Notion-like neutral theme + frame styles
  components/
    PostEditor.tsx        ← Yoopta config shared by both layouts
    DesktopFrame.tsx      ← Browser-window chrome
    MobileFrame.tsx       ← Phone-device chrome
    LayoutSwitcher.tsx    ← Desktop / Mobile toggle
  plugins/
    ImageGallery/         ← Custom multi-image grid plugin
  lib/
    mockUploader.ts       ← File → blob-URL with fake progress
    storage.ts            ← localStorage helpers (draft + title)
    seedPost.ts           ← Initial seed content
```

## Adding more plugins

Plugins are configured in `src/components/PostEditor.tsx::buildPlugins()`.
Add the package, install it, append to the `applyTheme([...])` array.

For a custom plugin, copy the shape of `src/plugins/ImageGallery/index.tsx`:
declare a `YooptaPlugin` with `type`, `elements` (with a `render`),
`commands` for programmatic insertion, and an `options.display` so it
appears in the slash menu.

## Notes

- Auto-save debounces at 250ms; storage key prefix is
  `yoopta-playground:` — clear it via DevTools → Application → Local
  Storage to wipe both the draft and the chosen layout mode.
- The mock uploader uses `URL.createObjectURL`, which means uploaded
  images live for the lifetime of the page. Reload = blank images on
  the gallery, by design.
