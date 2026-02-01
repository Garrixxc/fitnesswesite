'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function DeleteExpertButton({ expertId, expertName }: { expertId: string; expertName: string }) {
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();

    const handleDelete = async () => {
        if (!confirm(`Are you sure you want to delete "${expertName}"?`)) {
            return;
        }

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/admin/experts/${expertId}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                throw new Error('Failed to delete expert');
            }

            toast.success('Expert deleted successfully');
            router.refresh();
        } catch (error) {
            toast.error('Failed to delete expert');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
        >
            <Trash2 className="h-4 w-4" />
        </button>
    );
}
