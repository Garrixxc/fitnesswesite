'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Check } from 'lucide-react';

interface RegistrationFormProps {
    event: {
        id: string;
        title: string;
        slug: string;
        registrationTypes: {
            id: string;
            name: string;
            distanceKm: number | null;
            price: number;
            capacity: number | null;
        }[];
    };
    registrationOpen: boolean;
    isUpcoming: boolean;
}

export function RegistrationForm({ event, registrationOpen, isUpcoming }: RegistrationFormProps) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [selectedType, setSelectedType] = useState<string>(event.registrationTypes[0]?.id || '');
    const [loading, setLoading] = useState(false);

    const selectedOption = event.registrationTypes.find((t) => t.id === selectedType);

    const handleRegister = async () => {
        if (status === 'unauthenticated') {
            toast.error('Please sign in to register');
            router.push(`/signin?callbackUrl=/events/${event.slug}`);
            return;
        }

        if (!selectedType) {
            toast.error('Please select a registration type');
            return;
        }

        setLoading(true);

        try {
            // Create Razorpay order
            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId: event.id,
                    registrationTypeId: selectedType,
                }),
            });

            if (!orderRes.ok) {
                const error = await orderRes.json();
                throw new Error(error.message || 'Failed to create order');
            }

            const { orderId, amount, currency, registrationId } = await orderRes.json();

            // Initialize Razorpay
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
                amount,
                currency,
                name: 'FitnessHub',
                description: `${event.title} - ${selectedOption?.name}`,
                order_id: orderId,
                handler: async function (response: any) {
                    try {
                        // Verify payment
                        const verifyRes = await fetch('/api/razorpay/verify-payment', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                registrationId,
                                razorpayOrderId: response.razorpay_order_id,
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpaySignature: response.razorpay_signature,
                            }),
                        });

                        if (!verifyRes.ok) {
                            throw new Error('Payment verification failed');
                        }

                        toast.success('Registration successful! 🎉');
                        router.push('/account/registrations');
                    } catch (error) {
                        toast.error('Payment verification failed');
                        console.error(error);
                    }
                },
                prefill: {
                    name: session?.user?.name || '',
                    email: session?.user?.email || '',
                },
                theme: {
                    color: '#6366F1',
                },
            };

            const razorpay = new (window as any).Razorpay(options);
            razorpay.on('payment.failed', function (response: any) {
                toast.error('Payment failed. Please try again.');
                console.error(response.error);
            });
            razorpay.open();
        } catch (error: any) {
            toast.error(error.message || 'Failed to initiate payment');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (!isUpcoming) {
        return (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                <div className="text-4xl mb-3">📅</div>
                <h3 className="text-lg font-semibold">Event Completed</h3>
                <p className="mt-2 text-sm text-white/60">
                    This event has already taken place
                </p>
            </div>
        );
    }

    if (!registrationOpen) {
        return (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                <div className="text-4xl mb-3">🔒</div>
                <h3 className="text-lg font-semibold">Registration Closed</h3>
                <p className="mt-2 text-sm text-white/60">
                    Registrations for this event are no longer available
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6 backdrop-blur-sm">
            <h3 className="text-xl font-bold">Register for Event</h3>
            <p className="mt-1 text-sm text-white/60">Choose your distance and complete payment</p>

            {/* Registration Types */}
            <div className="mt-6 space-y-3">
                {event.registrationTypes.map((type) => (
                    <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-all ${selectedType === type.id
                            ? 'border-indigo-500 bg-indigo-500/10'
                            : 'border-white/10 bg-white/5 hover:border-white/20'
                            }`}
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <div
                                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedType === type.id
                                            ? 'border-indigo-500 bg-indigo-500'
                                            : 'border-white/30'
                                            }`}
                                    >
                                        {selectedType === type.id && <Check className="h-3 w-3 text-white" />}
                                    </div>
                                    <span className="font-semibold">{type.name}</span>
                                </div>
                                {type.distanceKm && (
                                    <div className="mt-1 text-sm text-white/60">{type.distanceKm} km</div>
                                )}
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-indigo-400">
                                    ₹{type.price.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            {/* Total */}
            {selectedOption && (
                <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-white/60">Total Amount</span>
                        <span className="text-2xl font-bold text-indigo-400">
                            ₹{selectedOption.price.toLocaleString()}
                        </span>
                    </div>
                </div>
            )}

            {/* Register Button */}
            <button
                onClick={handleRegister}
                disabled={loading || !selectedType}
                className="mt-6 w-full rounded-xl bg-indigo-500 py-4 font-semibold text-white transition-all hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? 'Processing...' : 'Proceed to Payment'}
            </button>

            <p className="mt-4 text-center text-xs text-white/40">
                Secure payment powered by Razorpay
            </p>
        </div>
    );
}
