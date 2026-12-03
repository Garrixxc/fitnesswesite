import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { uploadImageToS3 } from '@/lib/s3-upload';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

// Allowlist of valid S3 folder prefixes to prevent path traversal
const ALLOWED_FOLDERS = new Set(['events', 'experts', 'clubs', 'profile', 'uploads', 'players', 'payments', 'league']);

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Rate limit: 30 uploads per hour per user (serverless-safe DB store)
    const userId = (session.user as any).id as string;
    const rl = await rateLimit(userId, 'upload', 30, 3600);
    if (!rl.ok) {
      return NextResponse.json(
        { error: 'Upload limit reached. Please try again later.' },
        { status: 429 }
      );
    }

    // Get form data
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const rawFolder = (formData.get('folder') as string) || 'uploads';

    // ── Path traversal guard ───────────────────────────────────────
    // Only allow known folder names; reject anything with slashes, dots, etc.
    const folder = rawFolder.replace(/[^a-z0-9-_]/gi, '');
    if (!ALLOWED_FOLDERS.has(folder)) {
      return NextResponse.json(
        { error: `Invalid upload folder. Allowed: ${[...ALLOWED_FOLDERS].join(', ')}` },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Upload to S3
    const result = await uploadImageToS3(file, folder);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      url: result.url,
    });
  } catch (error: any) {
    logger.error('Upload API error:', { error });
    return NextResponse.json(
      { error: error.message || 'Failed to upload image' },
      { status: 500 }
    );
  }
}
