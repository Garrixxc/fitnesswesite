'use client';

import { ExternalLink } from 'lucide-react';

interface OrganizerRegisterButtonProps {
  url: string | null | undefined;
  eventTitle: string;
}

export function OrganizerRegisterButton({ url, eventTitle }: OrganizerRegisterButtonProps) {
  if (!url?.trim()) {
    return (
      <p className="rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4 text-center text-sm text-charcoal/60">
        Registration link will be shared by the organizer.
      </p>
    );
  }

  const href = url.startsWith('http') ? url : `https://${url}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-charcoal bg-charcoal px-6 py-4 text-base font-semibold text-white shadow-sm transition-all hover:bg-warm-beige hover:text-charcoal"
    >
      Register on Organizer Website
      <ExternalLink className="h-5 w-5" />
    </a>
  );
}
