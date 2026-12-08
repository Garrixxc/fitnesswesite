// src/lib/client-upload.ts
// Browser-side image upload: downscale phone photos under the 2MB limit, then POST /api/upload.

export type UploadFolder = 'players' | 'payments' | 'league';

/** Downscale a phone photo to a JPEG under the 2MB upload limit. */
export async function compressImage(file: File, maxDim = 1200): Promise<File> {
  if (file.size < 600_000 && /image\/(jpeg|png|webp)/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob: Blob = await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not process image'))), 'image/jpeg', 0.85),
  );
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export async function uploadImage(file: File, folder: UploadFolder, maxDim?: number): Promise<string> {
  const fd = new FormData();
  fd.append('file', await compressImage(file, maxDim));
  fd.append('folder', folder);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed');
  return data.url as string;
}
