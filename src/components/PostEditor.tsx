'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import YooptaEditor, {
  createYooptaEditor,
  type YooptaContentValue,
} from '@yoopta/editor';
import {
  FloatingToolbar,
  FloatingBlockActions,
  SlashCommandMenu,
} from '@yoopta/ui';
import { applyTheme } from '@yoopta/themes-shadcn';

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
import { loadDraft, loadTitle, saveDraft, saveTitle, clearDraft } from '@/lib/storage';
import { SEED_POST, SEED_TITLE } from '@/lib/seedPost';

const MARKS = [Bold, Italic, Underline, Strike, CodeMark, Highlight];

function buildPlugins() {
  // Mock upload handlers — return blob URLs synchronously after a small delay.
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

  // Configure plugins that need upload handlers. Yoopta plugin option types
  // are loosely typed across versions, so cast through unknown at the boundary.
  const ImageWithUpload = Image.extend({
    options: { upload: imageUpload } as unknown as Parameters<typeof Image.extend>[0]['options'],
  });
  const VideoWithUpload = Video.extend({
    options: { onUpload: videoUpload } as unknown as Parameters<typeof Video.extend>[0]['options'],
  });
  const FileWithUpload = File.extend({
    options: { onUpload: mockUploadFile } as unknown as Parameters<typeof File.extend>[0]['options'],
  });

  return applyTheme([
    Paragraph,
    Headings.HeadingOne,
    Headings.HeadingTwo,
    Headings.HeadingThree,
    Blockquote,
    Callout,
    Lists.NumberedList,
    Lists.BulletedList,
    Lists.TodoList,
    Code,
    CodeGroup,
    Link,
    Embed,
    ImageWithUpload,
    VideoWithUpload,
    FileWithUpload,
    Accordion,
    Divider,
    Table,
    // Our custom one is appended last
    ImageGallery,
  ]);
}

export type PostEditorProps = {
  /** Visual width budget for the writing column (desktop ≈ 720, mobile ≈ 343). */
  width: number | string;
  /** Slightly tightens spacing on mobile. */
  compact?: boolean;
  /** Shared instance id so both layouts can share the same editor across re-mounts. */
  instanceId?: string;
};

export function PostEditor({ width, compact, instanceId }: PostEditorProps) {
  const plugins = useMemo(() => buildPlugins(), []);
  const initialValue = useMemo<YooptaContentValue>(
    () => loadDraft() ?? SEED_POST,
    [],
  );

  const editor = useMemo(
    () => createYooptaEditor({ plugins, marks: MARKS, value: initialValue, id: instanceId }),
    [plugins, initialValue, instanceId],
  );

  const [title, setTitle] = useState<string>(() => loadTitle() || SEED_TITLE);

  // Persist title
  useEffect(() => {
    saveTitle(title);
  }, [title]);

  // Persist editor content (debounced)
  const saveTimer = useRef<number | null>(null);
  const onChange = (value: YooptaContentValue) => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveDraft(value), 250);
  };

  return (
    <div
      className="post-editor"
      data-compact={compact ? 'true' : undefined}
      style={{ ['--editor-width' as string]: typeof width === 'number' ? `${width}px` : width }}
    >
      <header className="post-editor__header">
        <input
          className="post-editor__title"
          placeholder="Post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button
          type="button"
          className="post-editor__reset"
          onClick={() => {
            clearDraft();
            window.location.reload();
          }}
          aria-label="Reset draft"
          title="Reset draft to seed content"
        >
          Reset
        </button>
      </header>

      <div className="post-editor__canvas">
        <YooptaEditor
          editor={editor}
          onChange={onChange}
          placeholder="Type / for blocks, or just start writing…"
          autoFocus={false}
          style={{ width: '100%' }}
        >
          <SlashCommandMenu />
          <FloatingToolbar />
          <FloatingBlockActions />
        </YooptaEditor>
      </div>
    </div>
  );
}
