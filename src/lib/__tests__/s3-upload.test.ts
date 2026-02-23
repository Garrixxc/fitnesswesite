// src/lib/__tests__/s3-upload.test.ts
// Unit tests for validateImage (src/lib/s3-upload.ts)
// We mock 'sharp' so tests run without native binaries.
import { describe, it, expect, vi } from 'vitest';

vi.mock('sharp', () => {
    // Return a chainable sharp mock that resolves metadata
    const sharpMock = () => ({
        metadata: vi.fn().mockResolvedValue({ width: 800, height: 600, format: 'jpeg' }),
        resize: vi.fn().mockReturnThis(),
        jpeg: vi.fn().mockReturnThis(),
        toBuffer: vi.fn().mockResolvedValue(Buffer.from('mock-image')),
    });
    return { default: sharpMock };
});

import { validateImage } from '../s3-upload';

// Helper to create a mock File object
function makeMockFile(options: {
    sizeBytes: number;
    mimeType: string;
    name?: string;
}): File {
    const name = options.name ?? 'test.jpg';
    const bytes = new Uint8Array(options.sizeBytes);
    return new File([bytes], name, { type: options.mimeType });
}

describe('validateImage', () => {
    // ── Valid cases ──────────────────────────────────────────────────────────
    it('accepts a valid JPEG under 2MB', async () => {
        const file = makeMockFile({ sizeBytes: 500_000, mimeType: 'image/jpeg' });
        const result = await validateImage(file);
        expect(result.valid).toBe(true);
    });

    it('accepts a valid PNG under 2MB', async () => {
        const file = makeMockFile({ sizeBytes: 1_000_000, mimeType: 'image/png', name: 'test.png' });
        const result = await validateImage(file);
        expect(result.valid).toBe(true);
    });

    it('accepts a valid WEBP under 2MB', async () => {
        const file = makeMockFile({ sizeBytes: 800_000, mimeType: 'image/webp', name: 'test.webp' });
        const result = await validateImage(file);
        expect(result.valid).toBe(true);
    });

    // ── Size limit ────────────────────────────────────────────────────────────
    it('rejects a file exceeding 2MB', async () => {
        // 2097153 = 2MB + 1 byte
        const file = makeMockFile({ sizeBytes: 2_097_153, mimeType: 'image/jpeg' });
        const result = await validateImage(file);
        expect(result.valid).toBe(false);
        expect(result.error).toMatch(/2MB/i);
    });

    it('accepts a file exactly at the 2MB boundary', async () => {
        const file = makeMockFile({ sizeBytes: 2_097_152, mimeType: 'image/jpeg' });
        const result = await validateImage(file);
        expect(result.valid).toBe(true);
    });

    // ── MIME type allowlist ───────────────────────────────────────────────────
    it('rejects a GIF file type', async () => {
        const file = makeMockFile({ sizeBytes: 100_000, mimeType: 'image/gif', name: 'test.gif' });
        const result = await validateImage(file);
        expect(result.valid).toBe(false);
        expect(result.error).toMatch(/JPG|PNG|WEBP/i);
    });

    it('rejects a PDF masquerading as image (wrong MIME)', async () => {
        const file = makeMockFile({ sizeBytes: 100_000, mimeType: 'application/pdf', name: 'test.pdf' });
        const result = await validateImage(file);
        expect(result.valid).toBe(false);
    });

    it('rejects a text/html MIME type (XSS vector)', async () => {
        const file = makeMockFile({ sizeBytes: 100_000, mimeType: 'text/html', name: 'index.html' });
        const result = await validateImage(file);
        expect(result.valid).toBe(false);
    });

    it('rejects a SVG file (potential XSS vector)', async () => {
        const file = makeMockFile({ sizeBytes: 5_000, mimeType: 'image/svg+xml', name: 'test.svg' });
        const result = await validateImage(file);
        expect(result.valid).toBe(false);
    });

    // ── Return values ─────────────────────────────────────────────────────────
    it('returns width, height, and size for valid images', async () => {
        const file = makeMockFile({ sizeBytes: 500_000, mimeType: 'image/jpeg' });
        const result = await validateImage(file);
        expect(result.valid).toBe(true);
        expect(result.width).toBe(800);
        expect(result.height).toBe(600);
        expect(result.size).toBe(500_000);
    });
});
