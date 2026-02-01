'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function DeleteEventButton({ eventId, eventTitle }: { eventId: string; eventTitle: string }) {
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();

    const handleDelete = async () => {
        if (!confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
            return;
        }

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/admin/events/${eventId}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                throw new Error('Failed to delete event');
            }

            toast.success('Event deleted successfully');
            router.refresh();
        } catch (error) {
            toast.error('Failed to delete event');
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
            <Trash2 className="h-5 w-5" />
        </button>
    );
}
