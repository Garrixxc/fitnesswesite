'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Phone, ShieldCheck, X } from 'lucide-react';

interface PhoneVerificationModalProps {
    onVerified: () => void;
    onClose?: () => void;
}

export default function PhoneVerificationModal({ onVerified, onClose }: PhoneVerificationModalProps) {
    const [step, setStep] = useState<'phone' | 'otp'>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [phoneE164, setPhoneE164] = useState('');

    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCooldown]);

    // Load Turnstile script
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);

        // Turnstile callback
        (window as any).onTurnstileSuccess = (token: string) => {
            setTurnstileToken(token);
        };

        return () => {
            document.body.removeChild(script);
            delete (window as any).onTurnstileSuccess;
        };
    }, []);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone) return toast.error('Please enter a phone number');
        if (!turnstileToken) return toast.error('Please complete the captcha');

        setLoading(true);
        try {
            const res = await fetch('/api/phone/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, turnstileToken }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to send OTP');

            toast.success('OTP sent successfully!');
            setStep('otp');
            setResendCooldown(30);
            // We might need to handle the phoneE164 from server if we want strict matching, 
            // but for now we'll just allow the verify route to handle normalization.
        } catch (error: any) {
            toast.error(error.message);
            // Reset turnstile if it failed
            if ((window as any).turnstile) (window as any).turnstile.reset();
            setTurnstileToken(null);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const otpCode = otp.join('');
        if (otpCode.length !== 6) return toast.error('Please enter all 6 digits');

        setLoading(true);
        try {
            const res = await fetch('/api/phone/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, otp: otpCode }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Verification failed');

            toast.success('Phone verified successfully!');
            onVerified();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                    <X className="w-5 h-5 text-zinc-500" />
                </button>

                <div className="p-8">
                    <div className="flex justify-center mb-6">
                        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full">
                            {step === 'phone' ? (
                                <Phone className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                            ) : (
                                <ShieldCheck className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                            )}
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-center mb-2 text-zinc-900 dark:text-white">
                        {step === 'phone' ? 'Verify your phone' : 'Enter verification code'}
                    </h2>
                    <p className="text-center text-zinc-500 dark:text-zinc-400 mb-8">
                        {step === 'phone'
                            ? 'Required for organizer actions to ensure platform security.'
                            : `We've sent a 6-digit code to ${phone}`}
                    </p>

                    {step === 'phone' ? (
                        <form onSubmit={handleSendOtp} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Phone Number
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">+91</span>
                                    <Input
                                        type="tel"
                                        placeholder="9876543210"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="pl-12 py-6 text-lg tracking-wider"
                                        disabled={loading}
                                    />
                                </div>
                                <p className="text-xs text-zinc-400">Defaulting to India (+91). For others, include country code.</p>
                            </div>

                            <div className="flex justify-center">
                                <div
                                    className="cf-turnstile"
                                    data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                                    data-callback="onTurnstileSuccess"
                                ></div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full py-6 text-lg font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-lg shadow-indigo-500/20"
                                disabled={loading || !turnstileToken}
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                Send Verification Code
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-8">
                            <div className="flex justify-between gap-2">
                                {otp.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        ref={(el) => { otpRefs.current[idx] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(idx, e)}
                                        className="w-12 h-14 text-center text-2xl font-bold rounded-xl border-2 border-zinc-200 dark:border-zinc-700 focus:border-indigo-500 dark:focus:border-indigo-400 focus:outline-none transition-colors bg-transparent dark:text-white"
                                    />
                                ))}
                            </div>

                            <div className="space-y-4">
                                <Button
                                    type="submit"
                                    className="w-full py-6 text-lg font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-lg shadow-indigo-500/20"
                                    disabled={loading}
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                    Verify & Continue
                                </Button>

                                <div className="text-center">
                                    <button
                                        type="button"
                                        onClick={handleSendOtp}
                                        disabled={loading || resendCooldown > 0}
                                        className="text-sm font-medium text-indigo-600 dark:text-indigo-400 disabled:text-zinc-400 dark:disabled:text-zinc-600 transition-colors"
                                    >
                                        {resendCooldown > 0
                                            ? `Resend code in ${resendCooldown}s`
                                            : 'Resend code'}
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setStep('phone')}
                                    className="w-full text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                                >
                                    Change phone number
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
