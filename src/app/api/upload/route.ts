import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { uploadImageToS3 } from '@/lib/s3-upload';

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    const role = session?.user && (session.user as any).role;
    if (role !== 'ADMIN' && role !== 'ORGANIZER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get form data
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const folder = (formData.get('folder') as string) || 'uploads';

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
    console.error('Upload API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload image' },
      { status: 500 }
    );
  }
}
