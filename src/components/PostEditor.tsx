'use client';

import { useCallback, useMemo, useRef } from 'react';
import YooptaEditor, {
  createYooptaEditor,
  type RenderBlockProps,
  type YooptaContentValue,
  type YooptaPlugin,
} from '@yoopta/editor';
import { applyTheme } from '@yoopta/themes-shadcn';
import { BlockDndContext, SortableBlock } from '@yoopta/ui/block-dnd';
import { EditorChrome } from '@/components/EditorChrome';

// Block plugins
import Paragraph from '@yoopta/paragraph';
import Headings from '@yoopta/headings';
import Blockquote from '@yoopta/blockquote';
import Callout from '@yoopta/callout';
import Lists from '@yoopta/lists';
import { Code, CodeGroup } from '@yoopta/code';
import Link from '@yoopta/link';
import Embed from '@yoopta/embed';
import Image from '@yoopta/image';
import Video from '@yoopta/video';
import File from '@yoopta/file';
import Accordion from '@yoopta/accordion';
import Divider from '@yoopta/divider';
import Table from '@yoopta/table';

// Marks
import { Bold, Italic, Underline, Strike, CodeMark, Highlight } from '@yoopta/marks';

// Custom plugin
import ImageGallery from '@/plugins/ImageGallery';

// Local helpers
import { mockUploadImage, mockUploadFile } from '@/lib/mockUploader';
import { loadDraft, saveDraft } from '@/lib/storage';
import { SEED_POST } from '@/lib/seedPost';

const MARKS = [Bold, Italic, Underline, Strike, CodeMark, Highlight];

// Mock upload handlers — return blob URLs after a small delay.
const imageUpload = async (file: File) => {
  const asset = await mockUploadImage(file);
  return {
    src: asset.src,
    alt: asset.alt ?? '',
    sizes: { width: asset.width || 600, height: asset.height || 400 },
  };
};
const videoUpload = async (file: File) => {
  await new Promise((r) => setTimeout(r, 200));
  return {
    src: URL.createObjectURL(file),
    sizes: { width: 720, height: 405 },
  };
};

// Plugins configured with mock uploaders. Yoopta plugin option types are
// loosely typed across versions, so we cast through unknown at the boundary.
const ImageWithUpload = Image.extend({
  options: { upload: imageUpload } as unknown as Parameters<typeof Image.extend>[0]['options'],
});
const VideoWithUpload = Video.extend({
  options: { onUpload: videoUpload } as unknown as Parameters<typeof Video.extend>[0]['options'],
});
const FileWithUpload = File.extend({
  options: { onUpload: mockUploadFile } as unknown as Parameters<typeof File.extend>[0]['options'],
});

/**
 * The full catalog of available plugins. `id` is the stable string used
 * in the popover and in localStorage. Paragraph is always enabled because
 * Yoopta needs at least one block plugin to insert into.
 */
export type PluginDef = {
  id: string;
  label: string;
  /** True for plugins that cannot be turned off (paragraph). */
  required?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plugin: YooptaPlugin<any, any>;
};

export const ALL_PLUGINS: PluginDef[] = [
  { id: 'paragraph', label: 'Paragraph', required: true, plugin: Paragraph },
  { id: 'heading-one', label: 'Heading 1', plugin: Headings.HeadingOne },
  { id: 'heading-two', label: 'Heading 2', plugin: Headings.HeadingTwo },
  { id: 'heading-three', label: 'Heading 3', plugin: Headings.HeadingThree },
  { id: 'blockquote', label: 'Quote', plugin: Blockquote },
  { id: 'callout', label: 'Callout', plugin: Callout },
  { id: 'bulleted-list', label: 'Bulleted list', plugin: Lists.BulletedList },
  { id: 'numbered-list', label: 'Numbered list', plugin: Lists.NumberedList },
  { id: 'todo-list', label: 'Todo list', plugin: Lists.TodoList },
  { id: 'code', label: 'Code', plugin: Code },
  { id: 'code-group', label: 'Code group', plugin: CodeGroup },
  { id: 'link', label: 'Link', plugin: Link },
  { id: 'embed', label: 'Embed', plugin: Embed },
  { id: 'image', label: 'Image', plugin: ImageWithUpload },
  { id: 'image-gallery', label: 'Image gallery', plugin: ImageGallery },
  { id: 'video', label: 'Video', plugin: VideoWithUpload },
  { id: 'file', label: 'File', plugin: FileWithUpload },
  { id: 'accordion', label: 'Accordion', plugin: Accordion },
  { id: 'divider', label: 'Divider', plugin: Divider },
  { id: 'table', label: 'Table', plugin: Table },
];

export type PostEditorProps = {
  /** Set of plugin ids currently active. Paragraph is forced on regardless. */
  enabledPluginIds: ReadonlySet<string>;
};

export function PostEditor({ enabledPluginIds }: PostEditorProps) {
  // Re-create plugins + editor whenever the enabled set changes.
  const plugins = useMemo(
    () =>
      applyTheme(
        ALL_PLUGINS
          .filter((p) => p.required || enabledPluginIds.has(p.id))
          .map((p) => p.plugin),
      ),
    [enabledPluginIds],
  );

  const initialValue = useMemo<YooptaContentValue>(
    () => loadDraft() ?? SEED_POST,
    [],
  );

  const editor = useMemo(
    () => createYooptaEditor({ plugins, marks: MARKS, value: initialValue }),
    [plugins, initialValue],
  );

  // Debounced draft persistence
  const saveTimer = useRef<number | null>(null);
  const onChange = (value: YooptaContentValue) => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveDraft(value), 250);
  };

  // Wrap each block in SortableBlock so the floating drag-handle can
  // reorder blocks via @dnd-kit (provided by BlockDndContext below).
  const renderBlock = useCallback(
    ({ children, blockId }: RenderBlockProps) => (
      <SortableBlock id={blockId} useDragHandle>
        {children}
      </SortableBlock>
    ),
    [],
  );

  return (
    <div className="post-editor">
      <BlockDndContext editor={editor}>
        <YooptaEditor
          editor={editor}
          onChange={onChange}
          placeholder="Type / for blocks, or just start writing…"
          autoFocus={false}
          renderBlock={renderBlock}
          style={{ width: '100%' }}
        >
          <EditorChrome />
        </YooptaEditor>
      </BlockDndContext>
    </div>
  );
}
