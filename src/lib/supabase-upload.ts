import { supabaseAdmin } from './supabase';
import sharp from 'sharp';

export interface UploadResult {
    success: boolean;
    url?: string;
    error?: string;
}

export async function uploadImageToSupabase(file: File, folder: string = 'uploads'): Promise<UploadResult> {
    try {
        // Generate unique filename
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filename = `${timestamp}-${randomString}.${extension}`;
        const filePath = `${folder}/${filename}`;

        // Convert File to Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Optimize image with sharp
        const optimizedBuffer = await sharp(buffer)
            .resize(1200, 1200, {
                fit: 'inside',
                withoutEnlargement: true,
            })
            .jpeg({ quality: 85 })
            .toBuffer();

        // Upload to Supabase
        const { data, error } = await supabaseAdmin.storage
            .from('uploads')
            .upload(filePath, optimizedBuffer, {
                contentType: file.type,
                cacheControl: '3600',
                upsert: false
            });

        if (error) {
            throw error;
        }

        // Get public URL
        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('uploads')
            .getPublicUrl(filePath);

        return {
            success: true,
            url: publicUrl,
        };
    } catch (error: any) {
        console.error('Supabase upload error:', error);
        return {
            success: false,
            error: error.message || 'Failed to upload image',
        };
    }
}
