import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';

// Initialize S3 client
const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'ap-south-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME!;

export interface ImageValidationResult {
    valid: boolean;
    error?: string;
    width?: number;
    height?: number;
    size?: number;
    format?: string;
}

export interface UploadResult {
    success: boolean;
    url?: string;
    error?: string;
}

/**
 * Validate image file
 * - Max size: 500KB
 * - Formats: JPG, PNG, WEBP
 * - Min resolution: 300x300
 */
export async function validateImage(file: File): Promise<ImageValidationResult> {
    try {
        // Check file size (500KB = 512000 bytes)
        if (file.size > 512000) {
            return {
                valid: false,
                error: 'File size must be less than 500KB',
                size: file.size,
            };
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return {
                valid: false,
                error: 'Only JPG, PNG, and WEBP formats are allowed',
                format: file.type,
            };
        }

        // Convert File to Buffer for sharp
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Get image metadata
        const metadata = await sharp(buffer).metadata();

        // Check minimum resolution
        if (!metadata.width || !metadata.height || metadata.width < 300 || metadata.height < 300) {
            return {
                valid: false,
                error: 'Image must be at least 300x300 pixels',
                width: metadata.width,
                height: metadata.height,
            };
        }

        return {
            valid: true,
            width: metadata.width,
            height: metadata.height,
            size: file.size,
            format: file.type,
        };
    } catch (error) {
        return {
            valid: false,
            error: 'Invalid image file',
        };
    }
}

/**
 * Upload image to S3
 * Returns the public URL of the uploaded image
 */
export async function uploadImageToS3(file: File, folder: string = 'uploads'): Promise<UploadResult> {
    try {
        // Validate image first
        const validation = await validateImage(file);
        if (!validation.valid) {
            return {
                success: false,
                error: validation.error,
            };
        }

        // Generate unique filename
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filename = `${folder}/${timestamp}-${randomString}.${extension}`;

        // Convert File to Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Optimize image with sharp (compress while maintaining quality)
        const optimizedBuffer = await sharp(buffer)
            .resize(1200, 1200, {
                fit: 'inside',
                withoutEnlargement: true,
            })
            .jpeg({ quality: 85 })
            .toBuffer();

        // Upload to S3
        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: filename,
            Body: optimizedBuffer,
            ContentType: file.type,
            ACL: 'public-read', // Make file publicly accessible
        });

        await s3Client.send(command);

        // Construct public URL
        const url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${filename}`;

        return {
            success: true,
            url,
        };
    } catch (error: any) {
        console.error('S3 upload error:', error);
        return {
            success: false,
            error: error.message || 'Failed to upload image',
        };
    }
}

/**
 * Delete image from S3
 */
export async function deleteImageFromS3(url: string): Promise<boolean> {
    try {
        // Extract key from URL
        const urlParts = url.split('.amazonaws.com/');
        if (urlParts.length !== 2) {
            return false;
        }
        const key = urlParts[1];

        const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
        const command = new DeleteObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key,
        });

        await s3Client.send(command);
        return true;
    } catch (error) {
        console.error('S3 delete error:', error);
        return false;
    }
}
