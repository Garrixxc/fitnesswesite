'use client';

import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { Upload, X, Check, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
    folder?: string;
    label?: string;
    required?: boolean;
}

export function ImageUpload({
    value,
    onChange,
    folder = 'uploads',
    label = 'Image',
    required = false,
}: ImageUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [preview, setPreview] = useState<string | null>(value || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        setError(null);
        setUploading(true);

        try {
            // Client-side validation
            if (file.size > 512000) {
                throw new Error('File size must be less than 500KB');
            }

            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                throw new Error('Only JPG, PNG, and WEBP formats are allowed');
            }

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);

            // Upload to server
            const formData = new FormData();
            formData.append('file', file);
            formData.append('folder', folder);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            onChange(data.url);
        } catch (err: any) {
            setError(err.message);
            setPreview(null);
        } finally {
            setUploading(false);
        }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    const handleDrag = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        onChange('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-text">
                {label}
                {required && <span className="ml-1 text-accent">*</span>}
            </label>

            {preview ? (
                <div className="relative">
                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-card-border bg-card-bg">
                        <Image
                            src={preview}
                            alt="Preview"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white transition-all hover:bg-red-600"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            ) : (
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`
            relative cursor-pointer rounded-2xl border-2 border-dashed p-8 transition-all
            ${dragActive
                            ? 'border-primary bg-primary/10'
                            : 'border-card-border bg-card-bg hover:border-primary/50 hover:bg-card-bg/80'
                        }
          `}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleChange}
                        className="hidden"
                    />

                    <div className="flex flex-col items-center gap-3 text-center">
                        {uploading ? (
                            <>
                                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                <p className="text-sm text-text-muted">Uploading...</p>
                            </>
                        ) : (
                            <>
                                <Upload className="h-12 w-12 text-text-muted" />
                                <div>
                                    <p className="font-medium text-text">
                                        Drop image here or click to browse
                                    </p>
                                    <p className="mt-1 text-xs text-text-muted">
                                        JPG, PNG, WEBP • Max 500KB • Min 300×300px
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <p>{error}</p>
                </div>
            )}

            {value && !error && !uploading && (
                <div className="flex items-center gap-2 text-sm text-primary-300">
                    <Check className="h-4 w-4" />
                    <p>Image uploaded successfully</p>
                </div>
            )}
        </div>
    );
}
