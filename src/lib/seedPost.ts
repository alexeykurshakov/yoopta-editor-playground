import type { YooptaContentValue } from '@yoopta/editor';

// A small seed post so the editor isn't empty on first load.
// Uses raw block format directly — no editor instance needed.

// Deterministic IDs — using Math.random() here would produce different
// values on server vs. client and trigger React hydration mismatches.
let counter = 0;
const id = (): string => {
  counter += 1;
  return `seed-${counter.toString(36).padStart(4, '0')}`;
};

const blocks: YooptaContentValue = {};

function add(type: string, meta: { order: number; depth?: number }, value: unknown[]) {
  const blockId = id();
  blocks[blockId] = {
    id: blockId,
    type,
    meta: { order: meta.order, depth: meta.depth ?? 0 },
    // @ts-expect-error generic block value shape
    value,
  };
}

add('HeadingOne', { order: 0 }, [
  { id: id(), type: 'heading-one', children: [{ text: 'Welcome to the Yoopta playground' }], props: { nodeType: 'block' } },
]);

add('Paragraph', { order: 1 }, [
  {
    id: id(),
    type: 'paragraph',
    props: { nodeType: 'block' },
    children: [
      { text: 'This page is a sandbox to experience the editor we are evaluating for our post-creation flow. Try ' },
      { text: 'typing /', code: true },
      { text: ' to open the slash menu, or select text to format it.' },
    ],
  },
]);

add('Blockquote', { order: 2 }, [
  {
    id: id(),
    type: 'blockquote',
    props: { nodeType: 'block' },
    children: [{ text: '“Block-based editing makes long-form posts feel effortless.”' }],
  },
]);

add('HeadingTwo', { order: 3 }, [
  { id: id(), type: 'heading-two', children: [{ text: 'What you can try' }], props: { nodeType: 'block' } },
]);

add('BulletedList', { order: 4 }, [
  { id: id(), type: 'bulleted-list', props: { nodeType: 'block' }, children: [{ text: 'Drag the handle on the left to reorder blocks' }] },
]);
add('BulletedList', { order: 5 }, [
  { id: id(), type: 'bulleted-list', props: { nodeType: 'block' }, children: [{ text: 'Type / on a new line for the slash menu' }] },
]);
add('BulletedList', { order: 6 }, [
  { id: id(), type: 'bulleted-list', props: { nodeType: 'block' }, children: [{ text: 'Switch to Mobile in the top bar to see the same content responsively' }] },
]);

add('Callout', { order: 7 }, [
  {
    id: id(),
    type: 'callout',
    props: { nodeType: 'block', theme: 'info' },
    children: [{ text: 'Drafts are saved to your browser automatically. Refresh — your post stays.' }],
  },
]);

add('Divider', { order: 8 }, [
  { id: id(), type: 'divider', children: [{ text: '' }], props: { nodeType: 'void', theme: 'solid', color: '#E5E5E5' } },
]);

add('Paragraph', { order: 9 }, [
  {
    id: id(),
    type: 'paragraph',
    props: { nodeType: 'block' },
    children: [{ text: 'Add an image, an image gallery, an embed, a code block — anything below this line.' }],
  },
]);

export const SEED_POST: YooptaContentValue = blocks;
export const SEED_TITLE = 'My first post on the platform';
