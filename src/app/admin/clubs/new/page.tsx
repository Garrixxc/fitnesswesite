'use client';

import { AdminHeader } from '@/components/admin/AdminHeader';
import { ClubForm } from '@/components/admin/ClubForm';

export default function NewClubPage() {
    return (
        <div className="min-h-screen bg-warm-beige/10">
            <AdminHeader title="Add New Club" description="Add a running or fitness club with real details" />
            <div className="p-8">
                <ClubForm />
            </div>
        </div>
    );
}
