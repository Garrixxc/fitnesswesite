import { describe, it, expect } from 'vitest';
import { checkPickedImage, MAX_PICK_MB } from '../client-upload';

const MB = 1024 * 1024;

describe('checkPickedImage', () => {
  it('accepts normal phone photos and screenshots', () => {
    expect(checkPickedImage({ size: 4 * MB, type: 'image/jpeg' })).toBeNull();
    expect(checkPickedImage({ size: 900_000, type: 'image/png' })).toBeNull();
    expect(checkPickedImage({ size: MAX_PICK_MB * MB, type: 'image/webp' })).toBeNull();
  });
  it('rejects files over the limit with the actual size', () => {
    expect(checkPickedImage({ size: 25 * MB, type: 'image/jpeg' })).toMatch(/25\.0 MB.*under 10 MB/);
  });
  it('rejects other formats and empty files', () => {
    expect(checkPickedImage({ size: MB, type: 'image/heic' })).toMatch(/JPG, PNG or WEBP/);
    expect(checkPickedImage({ size: MB, type: 'application/pdf' })).toMatch(/JPG, PNG or WEBP/);
    expect(checkPickedImage({ size: 0, type: 'image/jpeg' })).toMatch(/empty/);
  });
});
