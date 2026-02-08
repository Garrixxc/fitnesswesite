'use client';

import { useState } from 'react';

interface NotificationPreferencesProps {
    notifications: {
        newEventsInCity: boolean;
        newEventsInSports: boolean;
        featuredEvents: boolean;
    };
    onChange: (notifications: any) => void;
}

export function NotificationPreferences({ notifications, onChange }: NotificationPreferencesProps) {
    const toggleNotification = (key: string) => {
        onChange({
            ...notifications,
            [key]: !notifications[key as keyof typeof notifications],
        });
    };

    const items = [
        {
            key: 'newEventsInCity',
            label: 'New events in my city',
            description: 'Get notified when events are added in your home city',
        },
        {
            key: 'newEventsInSports',
            label: 'New events in my sports',
            description: 'Updates for events matching your sport preferences',
        },
        {
            key: 'featuredEvents',
            label: 'Featured events (monthly digest)',
            description: 'Monthly roundup of curated events',
        },
    ];

    return (
        <div className="space-y-4">
            {items.map((item) => (
                <div
                    key={item.key}
                    className="flex items-start justify-between gap-4 rounded-xl border border-charcoal/10 bg-white p-4"
                >
                    <div className="flex-1">
                        <label htmlFor={item.key} className="block text-sm font-semibold text-charcoal">
                            {item.label}
                        </label>
                        <p className="mt-1 text-xs text-charcoal/60">{item.description}</p>
                    </div>
                    <button
                        type="button"
                        id={item.key}
                        role="switch"
                        aria-checked={notifications[item.key as keyof typeof notifications]}
                        onClick={() => toggleNotification(item.key)}
                        className={`
              relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              ${notifications[item.key as keyof typeof notifications] ? 'bg-primary' : 'bg-charcoal/20'}
            `}
                    >
                        <span
                            className={`
                pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                ${notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-0'}
              `}
                        />
                    </button>
                </div>
            ))}
        </div>
    );
}
