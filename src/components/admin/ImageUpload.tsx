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
            if (file.size > 1048576) {
                throw new Error('File size must be less than 1MB');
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
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Upload failed');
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
            <label className="block text-sm font-medium text-charcoal">
                {label}
                {required && <span className="ml-1 text-accent">*</span>}
            </label>

            {preview ? (
                <div className="relative">
                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-charcoal/10 bg-light-grey">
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
                            ? 'border-charcoal bg-charcoal/10'
                            : 'border-charcoal/20 bg-light-grey hover:border-charcoal/40 hover:bg-charcoal/5'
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
                                <Loader2 className="h-12 w-12 animate-spin text-charcoal" />
                                <p className="text-sm text-charcoal/70">Uploading...</p>
                            </>
                        ) : (
                            <>
                                <Upload className="h-12 w-12 text-charcoal/60" />
                                <div>
                                    <p className="font-medium text-charcoal">
                                        Drop image here or click to browse
                                    </p>
                                    <p className="mt-1 text-xs text-charcoal/70">
                                        JPG, PNG, WEBP • Max 1MB
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <p>{error}</p>
                </div>
            )}

            {value && !error && !uploading && (
                <div className="flex items-center gap-2 text-sm text-emerald-700">
                    <Check className="h-4 w-4" />
                    <p>Image uploaded successfully</p>
                </div>
            )}
        </div>
    );
}
