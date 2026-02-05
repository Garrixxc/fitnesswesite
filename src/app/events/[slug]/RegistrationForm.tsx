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

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount,
        currency,
        name: 'AthleteCult',
        description: `${event.title} - ${selectedOption?.name}`,
        order_id: orderId,
        handler: async function (response: any) {
          try {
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
            router.push('/profile');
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
          color: '#111111',
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.on('payment.failed', function () {
        toast.error('Payment failed. Please try again.');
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
      <div className="rounded-2xl border border-charcoal/10 bg-light-grey/50 p-6 text-center">
        <div className="mb-3 text-4xl">📅</div>
        <h3 className="text-lg font-semibold text-charcoal">Event Completed</h3>
        <p className="mt-2 text-sm text-charcoal/70">
          This event has already taken place
        </p>
      </div>
    );
  }

  if (!registrationOpen) {
    return (
      <div className="rounded-2xl border border-charcoal/10 bg-light-grey/50 p-6 text-center">
        <div className="mb-3 text-4xl">🔒</div>
        <h3 className="text-lg font-semibold text-charcoal">Registration Closed</h3>
        <p className="mt-2 text-sm text-charcoal/70">
          Registrations for this event are no longer available
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-card">
      <h3 className="text-xl font-bold text-charcoal">Register for Event</h3>
      <p className="mt-1 text-sm text-charcoal/70">Choose your distance and complete payment</p>

      <div className="mt-6 space-y-3">
        {event.registrationTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`w-full rounded-xl border-2 p-4 text-left transition-all ${
              selectedType === type.id
                ? 'border-charcoal bg-charcoal/5'
                : 'border-charcoal/15 bg-light-grey/30 hover:border-charcoal/25'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      selectedType === type.id
                        ? 'border-charcoal bg-charcoal'
                        : 'border-charcoal/30'
                    }`}
                  >
                    {selectedType === type.id && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <span className="font-semibold text-charcoal">{type.name}</span>
                </div>
                {type.distanceKm != null && (
                  <div className="mt-1 text-sm text-charcoal/60">{type.distanceKm} km</div>
                )}
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-charcoal">
                  ₹{type.price.toLocaleString()}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selectedOption && (
        <div className="mt-6 rounded-xl border border-charcoal/10 bg-light-grey/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-charcoal/70">Total Amount</span>
            <span className="text-2xl font-bold text-charcoal">
              ₹{selectedOption.price.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      <button
        onClick={handleRegister}
        disabled={loading || !selectedType}
        className="btn-primary-ac mt-6 w-full justify-center py-4 disabled:opacity-50"
      >
        {loading ? 'Processing...' : 'Proceed to Payment'}
      </button>

      <p className="mt-4 text-center text-xs text-charcoal/50">
        Secure payment powered by Razorpay
      </p>
    </div>
  );
}
