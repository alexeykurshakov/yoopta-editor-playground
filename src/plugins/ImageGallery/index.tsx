'use client';

import { useRef, useState } from 'react';
import {
  YooptaPlugin,
  generateId,
  buildBlockData,
  Blocks,
  Elements,
  useYooptaEditor,
  type SlateElement,
  type PluginElementRenderProps,
} from '@yoopta/editor';
import { mockUploadImage } from '@/lib/mockUploader';

// Each gallery item lives directly on the element props as an array.
// Keeping the data shape simple — a void block with a list of images.
type GalleryItem = { id: string; src: string; alt: string };

type ImageGalleryProps = {
  nodeType: 'void';
  items: GalleryItem[];
  columns: 2 | 3;
};

type ImageGalleryElement = SlateElement<'image-gallery', ImageGalleryProps>;
type ImageGalleryElementMap = { 'image-gallery': ImageGalleryElement };

function ImageGalleryRender(props: PluginElementRenderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const editor = useYooptaEditor();

  const element = props.element as ImageGalleryElement;
  const items = element.props?.items ?? [];
  const columns = element.props?.columns ?? 3;
  const blockId = props.blockId;

  async function onPickFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        Array.from(files).map(async (file) => {
          const asset = await mockUploadImage(file);
          return { id: generateId(), src: asset.src, alt: asset.alt ?? '' } as GalleryItem;
        }),
      );
      Elements.updateElement(editor, {
        blockId,
        type: 'image-gallery',
        props: { items: [...items, ...uploaded] },
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function removeAt(id: string) {
    Elements.updateElement(editor, {
      blockId,
      type: 'image-gallery',
      props: { items: items.filter((it) => it.id !== id) },
    });
  }

  function setColumns(n: 2 | 3) {
    Elements.updateElement(editor, {
      blockId,
      type: 'image-gallery',
      props: { columns: n },
    });
  }

  return (
    <div {...props.attributes} contentEditable={false} className="yoo-gallery">
      <div className="yoo-gallery__toolbar">
        <span className="yoo-gallery__label">Image gallery</span>
        <div className="yoo-gallery__cols">
          <button
            type="button"
            data-active={columns === 2}
            onClick={() => setColumns(2)}
            aria-label="2 columns"
          >
            2
          </button>
          <button
            type="button"
            data-active={columns === 3}
            onClick={() => setColumns(3)}
            aria-label="3 columns"
          >
            3
          </button>
        </div>
        <button
          type="button"
          className="yoo-gallery__add"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? 'Uploading…' : '+ Add images'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => onPickFiles(e.target.files)}
        />
      </div>

      {items.length === 0 ? (
        <button
          type="button"
          className="yoo-gallery__empty"
          onClick={() => inputRef.current?.click()}
        >
          Click to upload multiple images
        </button>
      ) : (
        <div
          className="yoo-gallery__grid"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {items.map((it) => (
            <figure key={it.id} className="yoo-gallery__item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.src} alt={it.alt} />
              <button
                type="button"
                className="yoo-gallery__remove"
                aria-label="Remove image"
                onClick={() => removeAt(it.id)}
              >
                ×
              </button>
            </figure>
          ))}
        </div>
      )}

      {props.children}
    </div>
  );
}

export const ImageGalleryCommands = {
  buildImageGalleryElements: (
    _editor: unknown,
    overrides: Partial<ImageGalleryProps> = {},
  ): ImageGalleryElement => ({
    id: generateId(),
    type: 'image-gallery',
    children: [{ text: '' }],
    props: {
      nodeType: 'void',
      items: overrides.items ?? [],
      columns: overrides.columns ?? 3,
    },
  }),
  insertImageGallery: (
    editor: Parameters<typeof Blocks.insertBlock>[0],
    options: { at?: number; focus?: boolean; items?: GalleryItem[] } = {},
  ) => {
    const element = ImageGalleryCommands.buildImageGalleryElements(editor, {
      items: options.items,
    });
    const block = buildBlockData({ value: [element], type: 'ImageGallery' });
    Blocks.insertBlock(editor, block.type, {
      at: options.at,
      focus: options.focus,
      blockData: block,
    });
  },
};

const ImageGallery = new YooptaPlugin<ImageGalleryElementMap>({
  type: 'ImageGallery',
  elements: {
    'image-gallery': {
      render: ImageGalleryRender,
      props: { nodeType: 'void', items: [], columns: 3 },
    },
  },
  options: {
    display: { title: 'Image gallery', description: 'Grid of multiple images' },
    shortcuts: ['gallery', 'images'],
  },
  commands: ImageGalleryCommands,
});

export default ImageGallery;
