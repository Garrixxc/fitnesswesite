'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, X, Info } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
    message: string;
    variant?: ToastVariant;
    action?: { label: string; onClick: () => void };
    duration?: number;
    onClose: () => void;
}

const variantConfig: Record<ToastVariant, { bg: string; icon: React.ReactNode }> = {
    success: {
        bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        icon: <CheckCircle className="h-5 w-5 text-emerald-600" />,
    },
    error: {
        bg: 'bg-red-50 border-red-200 text-red-800',
        icon: <XCircle className="h-5 w-5 text-red-600" />,
    },
    warning: {
        bg: 'bg-amber-50 border-amber-200 text-amber-800',
        icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
    },
    info: {
        bg: 'bg-sky-50 border-sky-200 text-sky-800',
        icon: <Info className="h-5 w-5 text-sky-600" />,
    },
};

export function Toast({ message, variant = 'success', action, duration = 5000, onClose }: ToastProps) {
    const [visible, setVisible] = useState(false);
    const config = variantConfig[variant];

    useEffect(() => {
        // Animate in
        requestAnimationFrame(() => setVisible(true));
        const timer = setTimeout(() => {
            setVisible(false);
            setTimeout(onClose, 300); // Wait for exit animation
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    return (
        <div
            className={`fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all duration-300 ${config.bg} ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
        >
            {config.icon}
            <span className="text-sm font-medium">{message}</span>
            {action && (
                <button
                    onClick={action.onClick}
                    className="ml-2 rounded-lg bg-white/80 px-3 py-1 text-xs font-semibold transition-colors hover:bg-white"
                >
                    {action.label}
                </button>
            )}
            <button
                onClick={() => {
                    setVisible(false);
                    setTimeout(onClose, 300);
                }}
                className="ml-1 rounded-lg p-1 transition-colors hover:bg-white/50"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}
