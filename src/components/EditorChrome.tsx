'use client';

/**
 * Yoopta v6 ships UI primitives as headless slot components — the empty
 * `<SlashCommandMenu />`, `<FloatingToolbar />`, etc. render nothing on
 * their own. This file mirrors the official `full-setup` example
 * (https://github.com/yoopta-editor/Yoopta-Editor/tree/master/web/next-app-example/components/playground/examples/full-setup)
 * and composes the three pieces of editor chrome:
 *
 *   - SlashCommandMenu (typed with `/`)
 *   - FloatingToolbar over text selection
 *   - FloatingBlockActions (`+`, drag handle) with a BlockOptions popover
 *     and an ActionMenuList for "turn into".
 */

import { useRef, useState, type ReactNode } from 'react';
import {
  Blocks,
  Marks,
  useYooptaEditor,
} from '@yoopta/editor';
import { SlashCommandMenu } from '@yoopta/ui/slash-command-menu';
import { FloatingToolbar } from '@yoopta/ui/floating-toolbar';
import { FloatingBlockActions } from '@yoopta/ui/floating-block-actions';
import { BlockOptions, useBlockActions } from '@yoopta/ui/block-options';
import { DragHandle } from '@yoopta/ui/block-dnd';
import { ActionMenuList } from '@yoopta/ui/action-menu-list';

export function EditorChrome() {
  return (
    <>
      <YooptaToolbar />
      <YooptaFloatingBlockActions />
      <YooptaSlashCommandMenu />
    </>
  );
}

/* ──────────── Slash command menu ──────────── */

function YooptaSlashCommandMenu() {
  return (
    <SlashCommandMenu>
      {(props) => (
        <SlashCommandMenu.Content>
          <SlashCommandMenu.List>
            <SlashCommandMenu.Empty>No blocks found</SlashCommandMenu.Empty>
            {props.items.map((item) => (
              <SlashCommandMenu.Item
                key={item.id}
                value={item.id}
                title={item.title}
                description={item.description}
                icon={item.icon}
              />
            ))}
          </SlashCommandMenu.List>
          <SlashCommandMenu.Footer />
        </SlashCommandMenu.Content>
      )}
    </SlashCommandMenu>
  );
}

/* ──────────── Floating toolbar ──────────── */

function YooptaToolbar() {
  const editor = useYooptaEditor();
  const turnIntoRef = useRef<HTMLButtonElement>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  // editor.formats is keyed by registered mark types; gate buttons so
  // toggling marks off via the popover doesn't show dead buttons.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const formats = (editor as any).formats ?? {};

  return (
    <>
      <FloatingToolbar frozen={actionMenuOpen}>
        <FloatingToolbar.Content>
          <FloatingToolbar.Group>
            <FloatingToolbar.Button
              ref={turnIntoRef}
              onClick={() => setActionMenuOpen(true)}
            >
              Turn into <Caret />
            </FloatingToolbar.Button>
          </FloatingToolbar.Group>
          <FloatingToolbar.Separator />
          <FloatingToolbar.Group>
            {formats.bold && <MarkButton type="bold" label="Bold (⌘B)"><B>B</B></MarkButton>}
            {formats.italic && <MarkButton type="italic" label="Italic (⌘I)"><I>I</I></MarkButton>}
            {formats.underline && <MarkButton type="underline" label="Underline (⌘U)"><U>U</U></MarkButton>}
            {formats.strike && <MarkButton type="strike" label="Strikethrough"><S>S</S></MarkButton>}
            {formats.code && <MarkButton type="code" label="Inline code"><span style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 12 }}>{'</>'}</span></MarkButton>}
            {formats.highlight && <MarkButton type="highlight" label="Highlight"><span style={{ background: '#fff3a3', padding: '0 3px', borderRadius: 2 }}>H</span></MarkButton>}
          </FloatingToolbar.Group>
        </FloatingToolbar.Content>
      </FloatingToolbar>

      <ActionMenuList
        open={actionMenuOpen}
        onOpenChange={setActionMenuOpen}
        anchor={turnIntoRef.current}
        view="small"
        placement="bottom-start"
      >
        <ActionMenuList.Content />
      </ActionMenuList>
    </>
  );
}

function MarkButton({ type, label, children }: { type: string; label: string; children: ReactNode }) {
  const editor = useYooptaEditor();
  return (
    <FloatingToolbar.Button
      active={Marks.isActive(editor, { type })}
      title={label}
      onClick={() => Marks.toggle(editor, { type })}
    >
      {children}
    </FloatingToolbar.Button>
  );
}

/* ──────────── Floating block actions (+ , drag handle, ⋮) ──────────── */

function YooptaFloatingBlockActions() {
  const editor = useYooptaEditor();
  const dragHandleRef = useRef<HTMLButtonElement>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const onPlusClick = (blockId: string | null) => {
    if (!blockId) return;
    const block = Blocks.getBlock(editor, { id: blockId });
    if (!block) return;
    Blocks.insertBlock(editor, 'Paragraph', {
      at: block.meta.order + 1,
      focus: true,
    });
  };

  const onDragClick = (blockId: string | null) => {
    if (!blockId) return;
    const block = Blocks.getBlock(editor, { id: blockId });
    if (!block) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (editor as any).setPath?.({ current: block.meta.order });
    setOptionsOpen(true);
  };

  return (
    <FloatingBlockActions frozen={optionsOpen}>
      {({ blockId }) => (
        <>
          <FloatingBlockActions.Button onClick={() => onPlusClick(blockId)} title="Add block">
            <PlusIcon />
          </FloatingBlockActions.Button>
          <DragHandle blockId={blockId} ref={dragHandleRef} asChild>
            <FloatingBlockActions.Button onClick={() => onDragClick(blockId)} title="Drag to reorder">
              <GripIcon />
            </FloatingBlockActions.Button>
          </DragHandle>

          <YooptaBlockOptions
            open={optionsOpen}
            onOpenChange={setOptionsOpen}
            blockId={blockId}
            anchor={dragHandleRef.current}
          />
        </>
      )}
    </FloatingBlockActions>
  );
}

function YooptaBlockOptions({
  open,
  onOpenChange,
  blockId,
  anchor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blockId: string | null;
  anchor: HTMLButtonElement | null;
}) {
  const { duplicateBlock, copyBlockLink, deleteBlock } = useBlockActions();
  const turnIntoRef = useRef<HTMLButtonElement>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  const close = () => onOpenChange(false);

  return (
    <>
      <BlockOptions open={open} onOpenChange={onOpenChange} anchor={anchor}>
        <BlockOptions.Content side="right" align="end">
          <BlockOptions.Group>
            <BlockOptions.Item ref={turnIntoRef} onSelect={() => setActionMenuOpen(true)} keepOpen>
              Turn into
            </BlockOptions.Item>
          </BlockOptions.Group>
          <BlockOptions.Separator />
          <BlockOptions.Group>
            <BlockOptions.Item onSelect={() => { if (blockId) { duplicateBlock(blockId); close(); } }}>
              Duplicate
            </BlockOptions.Item>
            <BlockOptions.Item onSelect={() => { if (blockId) { copyBlockLink(blockId); close(); } }}>
              Copy link to block
            </BlockOptions.Item>
            <BlockOptions.Item variant="destructive" onSelect={() => { if (blockId) { deleteBlock(blockId); close(); } }}>
              Delete
            </BlockOptions.Item>
          </BlockOptions.Group>
        </BlockOptions.Content>
      </BlockOptions>

      <ActionMenuList
        open={actionMenuOpen}
        onOpenChange={(menuOpen) => {
          setActionMenuOpen(menuOpen);
          if (!menuOpen) onOpenChange(false);
        }}
        anchor={turnIntoRef.current}
        view="small"
        placement="right-start"
      >
        <ActionMenuList.Content />
      </ActionMenuList>
    </>
  );
}

/* ──────────── Tiny inline icons (no extra dep) ──────────── */

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function GripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="9" cy="6" r="1.4" />
      <circle cx="15" cy="6" r="1.4" />
      <circle cx="9" cy="12" r="1.4" />
      <circle cx="15" cy="12" r="1.4" />
      <circle cx="9" cy="18" r="1.4" />
      <circle cx="15" cy="18" r="1.4" />
    </svg>
  );
}
function Caret() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function B({ children }: { children: ReactNode }) { return <span style={{ fontWeight: 700 }}>{children}</span>; }
function I({ children }: { children: ReactNode }) { return <span style={{ fontStyle: 'italic' }}>{children}</span>; }
function U({ children }: { children: ReactNode }) { return <span style={{ textDecoration: 'underline' }}>{children}</span>; }
function S({ children }: { children: ReactNode }) { return <span style={{ textDecoration: 'line-through' }}>{children}</span>; }
