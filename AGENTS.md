<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Yoopta editor (v6) — what you need to know before touching this app

This project uses **Yoopta v6** (`@yoopta/editor` 6.x), which is a major rewrite vs. v5. Most blog posts, AI training data, and old issues describe v4/v5 — they will mislead you. Treat this section as the source of truth.

## Canonical reference

The full reference example lives in the Yoopta repo:
**https://github.com/yoopta-editor/Yoopta-Editor/tree/master/web/next-app-example/components/playground/examples/full-setup**

When in doubt about how to compose a piece of editor UI, fetch a file from
that folder and copy its shape. The pattern this playground uses is
modelled after `editor.tsx` + `new-yoo-components/*.tsx` from there.

## Architecture (v6 specifics)

- **Editor instance** — `createYooptaEditor({ plugins, marks, value })` from `@yoopta/editor`. Plugins, marks, and the initial `value` are passed at create time, **not** as props on `<YooptaEditor>`. Pass only `editor`, `onChange`, `placeholder`, `style`, `renderBlock` to the component.
- **UI is headless** — `@yoopta/ui` ships slot-based primitives (think Radix). An empty `<SlashCommandMenu />`, `<FloatingToolbar />`, `<FloatingBlockActions />` will **render nothing visible**. You must compose the slots yourself; see `src/components/EditorChrome.tsx`.
- **Default styles** — `@yoopta/ui` injects its own CSS via a `style-inject` chunk at runtime. **Do not** try to `@import "@yoopta/ui/dist/index.css"` — that path is not exported. Just import the components and the styles arrive automatically.
- **Theme** — `applyTheme(plugins)` from `@yoopta/themes-shadcn` returns a themed plugin array. Pass that to `createYooptaEditor`.
- **Slate is the backend** — `@yoopta/editor` is built on Slate. Required peer deps: `slate`, `slate-react`, `slate-dom`. They're already installed.

## SSR and hydration

Yoopta-rendered blocks inject DOM attributes (`data-slate-node`, randomized
ids on void blocks, etc.) that **do not survive SSR cleanly** in Next.js
App Router. Two rules:

1. **Render the editor client-only.** Wrap it in `next/dynamic` with `ssr: false`. See `src/components/PostEditor.client.tsx` and the `dynamic(() => import('@/components/PostEditor.client'), { ssr: false, loading: ... })` call in `src/app/page.tsx`.
2. **No `Math.random()` at module load.** Anything in `src/lib/seedPost.ts` (or any other initial-value generator) that runs at import time must produce deterministic IDs — Math.random produces different values on the server and the client and makes hydration mismatches even with point #1 in place. Use a counter.

`<html suppressHydrationWarning>` in `src/app/layout.tsx` swallows attribute mismatches that browser extensions (Grammarly, ColorZilla, etc.) inject — leave it on.

## Plugin packages — installation gotchas

`@yoopta/themes-shadcn` static-imports a long list of plugin packages even
if you don't use them. If any are missing, the build fails with
`Module not found: Can't resolve '@yoopta/<name>'`. Always install:

```
@yoopta/steps @yoopta/table-of-contents @yoopta/tabs
@yoopta/math @yoopta/mention @yoopta/emoji
```

alongside whatever you actually configure. They're already in `package.json`.

`npm install` requires **`--legacy-peer-deps`** because Yoopta plugins
declare React 18 peers and we run React 19.

## Plugin import shapes (easy to get wrong)

- `@yoopta/code` — **default export is `{ Code, CodeGroup }`**, not a single plugin. Use the named exports: `import { Code, CodeGroup } from '@yoopta/code'`.
- `@yoopta/headings` — default export is `Headings`, an object: `Headings.HeadingOne | HeadingTwo | HeadingThree`.
- `@yoopta/lists` — default export is the same kind of object: `Lists.BulletedList | NumberedList | TodoList`.
- All other block plugins (Paragraph, Blockquote, Callout, Image, Video, File, Embed, Link, Accordion, Divider, Table) — default export is the plugin itself.
- Marks live in `@yoopta/marks`: `{ Bold, Italic, Underline, Strike, CodeMark, Highlight }`.

## Composing editor chrome (slot APIs)

These are the v6 components you'll touch most. Their slot APIs from `@yoopta/ui`:

### `<SlashCommandMenu>` (subpath: `@yoopta/ui/slash-command-menu`)
Slots: `Content, Input, List, Group, Item, Empty, Separator, Footer, Loading`.
The render-prop child receives `{ items, groupedItems }`. Items are
auto-derived from registered plugins via `getAllowedPluginsFromElement`.
Minimal working composition: `Content > List > {Empty + items.map(Item)} + Footer`.

### `<FloatingToolbar>` (subpath: `@yoopta/ui/floating-toolbar`)
Slots: `Content, Group, Separator, Button`.
Gate buttons with `editor.formats.<markType>` so the toolbar reflects
which mark plugins are currently registered. Use `Marks.toggle(editor, { type })` and `Marks.isActive(editor, { type })` from `@yoopta/editor`.
Use `frozen={true}` while a sub-popover (e.g. an ActionMenuList) is open
so the toolbar stays visible.

### `<FloatingBlockActions>` (subpath: `@yoopta/ui/floating-block-actions`)
Render-prop child receives `{ blockId, blockData, isVisible, hide }`.
Pair with `<DragHandle asChild>` from `@yoopta/ui/block-dnd` to make the
grip-icon button actually drag. Anchor a `<BlockOptions>` popover to the
drag-handle ref to expose Turn into / Duplicate / Copy link / Delete.

### `<BlockOptions>` (subpath: `@yoopta/ui/block-options`)
Slots: `Trigger, Content, Group, Item, Separator, Label`.
Use the `useBlockActions()` hook from the same package — it gives you
`{ duplicateBlock, copyBlockLink, deleteBlock }` keyed by block id.
For "Turn into", anchor a sub-`<ActionMenuList>` to a `BlockOptions.Item ref`.

### `<ActionMenuList>` (subpath: `@yoopta/ui/action-menu-list`)
Wrap with `<ActionMenuList.Content />` and pass `{ open, onOpenChange, anchor, view: 'small', placement }`. Items are auto-populated from registered plugins, same as the slash menu.

### Drag-to-reorder
Wrap `<YooptaEditor>` with `<BlockDndContext editor={editor}>` and pass:

```tsx
renderBlock={({ children, blockId }) => (
  <SortableBlock id={blockId} useDragHandle>{children}</SortableBlock>
)}
```

Both come from `@yoopta/ui/block-dnd`. Without this, the drag-handle
button has nothing to grab onto and reordering does nothing.

## Block / Marks / Elements namespace APIs (server- or chrome-side)

```ts
import { Blocks, Elements, Marks, useYooptaEditor } from '@yoopta/editor';

// Block ops
Blocks.getBlock(editor, { id });            // → YooptaBlockData | null
Blocks.insertBlock(editor, 'Paragraph', { at: index, focus: true });
Blocks.toggleBlock(editor, 'HeadingOne', { at: order, preserveContent: true });

// Element ops (within a block, e.g. inside a custom plugin's render)
Elements.updateElement(editor, { blockId, type: 'image-gallery', props: {...} });

// Marks (text formatting)
Marks.toggle(editor, { type: 'bold' });
Marks.isActive(editor, { type: 'bold' });
Marks.add(editor, { type: 'highlight', value: { color, backgroundColor } });
```

`useYooptaEditor()` returns the live editor instance and **must be
called inside a component that is a child of `<YooptaEditor>`**. The
chrome components and custom plugin render fns satisfy this.

## Authoring a custom plugin

Pattern in `src/plugins/ImageGallery/index.tsx`:

```ts
new YooptaPlugin<ElementMap>({
  type: 'ImageGallery',
  elements: {
    'image-gallery': {
      render: ({ element, attributes, children, blockId }) => …,
      props: { nodeType: 'void', /* defaults */ },
    },
  },
  options: {
    display: { title: 'Image gallery', description: '…' },  // shows up in slash menu
    shortcuts: ['gallery', 'images'],
  },
  commands: {
    insertImageGallery: (editor, opts) => {
      const block = buildBlockData({ value: [element], type: 'ImageGallery' });
      Blocks.insertBlock(editor, block.type, { at, focus, blockData: block });
    },
  },
  parsers: { html: { … }, markdown: { … }, email: { … } }, // optional
});
```

Void blocks: set `props.nodeType: 'void'`, render with
`contentEditable={false}` on the wrapping element, and still spread
`attributes` and render `children` (Slate needs the empty text node).

## Mock uploaders

Image / video / file plugins accept upload handlers via `.extend({ options })`.
Yoopta plugin option types are loose across versions — cast through
`unknown` at the boundary; see `src/components/PostEditor.tsx`. The
returned shape varies per plugin (image wants `{ src, alt, sizes }`,
file wants `{ src, name, size, format }`, etc.). Check `node_modules/@yoopta/<plugin>/dist/types.d.ts` if unsure.

## Verification routine after editor changes

1. `npx tsc --noEmit` — must be clean.
2. `npm run dev` and open `http://localhost:3000`:
   - Type `/` on a fresh line — slash menu opens with icons + descriptions.
   - Hover a block — `+` and grip handle appear on the left.
   - Click the grip — Turn into / Duplicate / Copy link / Delete popover.
   - Drag the grip — block reorders.
   - Select text — floating toolbar appears with mark buttons.
3. `npm run build` — production build must succeed (it's pre-rendered static; the editor itself is `dynamic({ ssr: false })`).

If the slash menu, toolbar, or block actions render nothing, you most
likely forgot the slot composition — check `src/components/EditorChrome.tsx`
and the canonical reference linked at the top of this section.
