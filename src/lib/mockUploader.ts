// Mock uploader — turns a local File into a blob URL after a small delay
// so the editor experience feels real (loading state visible) without a backend.

export type UploadedAsset = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

export function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

export async function mockUploadImage(
  file: File,
  onProgress?: (p: { loaded: number; total: number; percentage: number }) => void,
): Promise<UploadedAsset> {
  const total = file.size;
  // Fake progress
  if (onProgress) {
    for (const pct of [25, 60, 100]) {
      await new Promise((r) => setTimeout(r, 80));
      onProgress({ loaded: Math.round((total * pct) / 100), total, percentage: pct });
    }
  } else {
    await new Promise((r) => setTimeout(r, 250));
  }

  const src = URL.createObjectURL(file);
  const { width, height } = await readImageDimensions(file);
  return { src, alt: file.name, width, height };
}

export async function mockUploadFile(
  file: File,
): Promise<{ src: string; name: string; size: number; format?: string }> {
  await new Promise((r) => setTimeout(r, 200));
  return {
    src: URL.createObjectURL(file),
    name: file.name,
    size: file.size,
    format: file.type.split('/').pop() || file.type,
  };
}
