// src/lib/client-upload.ts
// Browser-side image upload: check the picked file, downscale phone photos under the
// server's 2MB limit, then POST /api/upload.

export type UploadFolder = 'players' | 'payments' | 'league';

/** Largest file a player may pick. Bigger files can freeze cheaper phones while resizing. */
export const MAX_PICK_MB = 10;
/** The server rejects anything above this (see validateImage in s3-upload.ts). */
const SERVER_MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const UPLOAD_HINT = `JPG, PNG or WEBP · max ${MAX_PICK_MB} MB`;

/** Returns an error message for a file the player shouldn't upload, or null if it's fine. */
export function checkPickedImage(file: { size: number; type: string }): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Please choose a JPG, PNG or WEBP image (HEIC photos: take a screenshot of it or change camera format to "Most compatible")';
  }
  if (file.size > MAX_PICK_MB * 1024 * 1024) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return `This image is ${mb} MB. Please choose one under ${MAX_PICK_MB} MB`;
  }
  if (file.size === 0) return 'This file is empty. Please choose another image';
  return null;
}

async function toJpeg(bitmap: ImageBitmap, maxDim: number, quality: number): Promise<Blob> {
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not process image'))), 'image/jpeg', quality),
  );
}

/** Downscale a phone photo to a JPEG under the 2MB upload limit. */
export async function compressImage(file: File, maxDim = 1200): Promise<File> {
  if (file.size < 600_000 && /image\/(jpeg|png|webp)/.test(file.type)) return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Could not read this image. Please try a different photo or a screenshot of it');
  }
  // Step quality (and then size) down until it fits under the server limit.
  const attempts: [number, number][] = [[maxDim, 0.85], [maxDim, 0.7], [Math.round(maxDim * 0.75), 0.7]];
  let blob: Blob | null = null;
  for (const [dim, q] of attempts) {
    blob = await toJpeg(bitmap, dim, q);
    if (blob.size <= SERVER_MAX_BYTES) break;
  }
  bitmap.close?.();
  if (!blob || blob.size > SERVER_MAX_BYTES) throw new Error('This image is too large. Please choose a smaller one');
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export async function uploadImage(file: File, folder: UploadFolder, maxDim?: number): Promise<string> {
  const problem = checkPickedImage(file);
  if (problem) throw new Error(problem);
  const fd = new FormData();
  fd.append('file', await compressImage(file, maxDim));
  fd.append('folder', folder);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed');
  return data.url as string;
}
