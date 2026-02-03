'use client';

import { useState } from 'react';
import { Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DeleteButtonProps {
    id: string;
    endpoint: string;
    itemName: string;
    onSuccess?: () => void;
}

export function DeleteButton({ id, endpoint, itemName, onSuccess }: DeleteButtonProps) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const handleDelete = async () => {
        setDeleting(true);
        setError(null);

        try {
            const response = await fetch(`${endpoint}/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to delete');
            }

            // Success
            if (onSuccess) {
                onSuccess();
            } else {
                router.refresh();
            }
            setShowConfirm(false);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setDeleting(false);
        }
    };

    if (showConfirm) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-2xl border border-card-border bg-card-bg p-6 shadow-2xl">
                    <div className="flex items-start gap-4">
                        <div className="rounded-full bg-red-500/20 p-3">
                            <AlertTriangle className="h-6 w-6 text-red-400" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-heading text-lg font-bold text-white">Confirm Deletion</h3>
                            <p className="mt-2 text-sm text-text-muted">
                                Are you sure you want to delete <span className="font-semibold text-white">{itemName}</span>?
                                This action cannot be undone.
                            </p>

                            {error && (
                                <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                        <button
                            onClick={() => setShowConfirm(false)}
                            disabled={deleting}
                            className="flex-1 rounded-xl border border-card-border bg-card-bg px-4 py-2.5 font-medium text-text transition-colors hover:bg-card-border disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 font-medium text-white transition-all hover:bg-red-600 disabled:opacity-50"
                        >
                            {deleting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Deleting...
                                </span>
                            ) : (
                                'Delete'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={() => setShowConfirm(true)}
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-red-400 transition-all hover:bg-red-500/20"
            title="Delete"
        >
            <Trash2 className="h-5 w-5" />
        </button>
    );
}
