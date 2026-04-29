'use client';

import { useState, useEffect, use } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ClubForm } from '@/components/admin/ClubForm';
import { Loader2 } from 'lucide-react';

export default function EditClubPage(props: { params: Promise<{ id: string }> }) {
    const params = use(props.params);
    const [club, setClub] = useState<any>(null);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchClub = async () => {
            try {
                const response = await fetch(`/api/admin/clubs/${params.id}`);
                if (!response.ok) throw new Error('Failed to fetch club');
                const data = await response.json();
                setClub(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setFetching(false);
            }
        };

        fetchClub();
    }, [params.id]);

    if (fetching) {
        return (
            <div className="min-h-screen bg-warm-beige/10">
                <AdminHeader title="Edit Club" description="Loading club data..." />
                <div className="flex min-h-[400px] items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        );
    }

    if (error || !club) {
        return (
            <div className="min-h-screen bg-warm-beige/10 p-8">
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                    {error || 'Club not found'}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-warm-beige/10">
            <AdminHeader title={`Edit ${club.name}`} description="Update club information and media" />
            <div className="p-8">
                <ClubForm initialData={club} isEditing />
            </div>
        </div>
    );
}
