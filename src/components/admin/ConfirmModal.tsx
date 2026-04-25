'use client';

import { useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

interface ConfirmModalProps {
    title: string;
    message: string;
    confirmLabel?: string;
    confirmVariant?: 'danger' | 'primary';
    showDontAskAgain?: boolean;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    onDontAskAgainChange?: (checked: boolean) => void;
}

export function ConfirmModal({
    title,
    message,
    confirmLabel = 'Confirm',
    confirmVariant = 'primary',
    showDontAskAgain = false,
    loading = false,
    onConfirm,
    onCancel,
    onDontAskAgainChange,
}: ConfirmModalProps) {
    const [dontAsk, setDontAsk] = useState(false);

    const confirmBg = confirmVariant === 'danger'
        ? 'bg-red-600 hover:bg-red-700'
        : 'bg-charcoal hover:bg-charcoal/90';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/20 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-charcoal/10 bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-start gap-4">
                    <div className={`rounded-full p-3 ${confirmVariant === 'danger' ? 'bg-red-100' : 'bg-amber-100'}`}>
                        <AlertTriangle className={`h-6 w-6 ${confirmVariant === 'danger' ? 'text-red-600' : 'text-amber-600'}`} />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-heading text-lg font-bold text-charcoal">{title}</h3>
                        <p className="mt-2 text-sm text-charcoal/70">{message}</p>
                    </div>
                    <button
                        onClick={onCancel}
                        className="rounded-lg p-1 text-charcoal/40 transition-colors hover:text-charcoal"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {showDontAskAgain && (
                    <label className="mt-4 flex items-center gap-2 text-sm text-charcoal/60 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={dontAsk}
                            onChange={(e) => {
                                setDontAsk(e.target.checked);
                                onDontAskAgainChange?.(e.target.checked);
                            }}
                            className="rounded border-charcoal/30"
                        />
                        Don't ask again this session
                    </label>
                )}

                <div className="mt-6 flex gap-3">
                    <button
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 rounded-xl border border-charcoal/20 bg-white px-4 py-2.5 font-medium text-charcoal transition-colors hover:bg-light-grey disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`flex-1 rounded-xl px-4 py-2.5 font-medium text-white transition-all disabled:opacity-50 ${confirmBg}`}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Processing...
                            </span>
                        ) : (
                            confirmLabel
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
