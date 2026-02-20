'use client';

import { ExternalLink, CalendarDays } from 'lucide-react';
import { InternalRegistrationForm } from './InternalRegistrationForm';

interface EventRegistrationSectionProps {
    event: {
        id: string;
        title: string;
        registrationMode: 'INTERNAL' | 'EXTERNAL';
        externalRegistrationUrl: string | null;
        registrationTypes: {
            id: string;
            name: string;
            distanceKm: number | null;
            price: number;
        }[];
    };
    user?: {
        id: string;
        name?: string | null;
        email?: string | null;
        phone?: string | null;
    } | null;
}

export function EventRegistrationSection({ event, user }: EventRegistrationSectionProps) {
    if (event.registrationMode === 'EXTERNAL') {
        if (!event.externalRegistrationUrl?.trim()) {
            return (
                <div className="rounded-3xl border border-charcoal/10 bg-light-grey/50 p-6 text-center">
                    <CalendarDays className="mx-auto h-8 w-8 text-charcoal/30 mb-2" />
                    <p className="text-sm font-semibold text-charcoal/60">
                        Registration link will be shared by the organizer soon.
                    </p>
                </div>
            );
        }

        const href = event.externalRegistrationUrl.startsWith('http') ? event.externalRegistrationUrl : `https://${event.externalRegistrationUrl}`;

        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-charcoal bg-charcoal px-6 py-4 text-base font-bold text-white shadow-lg transition-all hover:bg-warm-beige hover:text-charcoal active:scale-[0.98]"
            >
                <span>Register on Organizer Website</span>
                <ExternalLink className="h-5 w-5" />
            </a>
        );
    }

    // Internal Registration
    return (
        <InternalRegistrationForm
            eventId={event.id}
            eventTitle={event.title}
            registrationTypes={event.registrationTypes}
            initialData={{
                name: user?.name || '',
                email: user?.email || '',
                phone: user?.phone || '',
            }}
        />
    );
}
