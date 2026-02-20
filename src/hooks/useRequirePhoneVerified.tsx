'use client';

import { useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import PhoneVerificationModal from '@/components/auth/PhoneVerificationModal';

export function useRequirePhoneVerified() {
    const { data: session, update } = useSession();
    const [showModal, setShowModal] = useState(false);
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

    const isVerified = (session?.user as any)?.phoneVerified === true;

    const requirePhone = useCallback(
        (action: () => void) => {
            if (isVerified) {
                action();
            } else {
                setPendingAction(() => action);
                setShowModal(true);
            }
        },
        [isVerified]
    );

    const handleVerified = async () => {
        // Refresh session to get updated phoneVerified status
        await update();
        setShowModal(false);
        if (pendingAction) {
            pendingAction();
            setPendingAction(null);
        }
    };

    const PhoneVerificationUI = showModal ? (
        <PhoneVerificationModal
            onVerified={handleVerified}
            onClose={() => setShowModal(false)}
        />
    ) : null;

    return {
        requirePhone,
        isVerified,
        PhoneVerificationUI,
        setShowModal,
    };
}
