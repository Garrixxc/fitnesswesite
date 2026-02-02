'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';

export default function NewDiscountCodePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        code: '',
        description: '',
        type: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED_AMOUNT',
        value: '',
        applicableToAllEvents: true,
        minAmount: '',
        maxDiscount: '',
        usageLimit: '',
        perUserLimit: '',
        validFrom: '',
        validUntil: '',
        active: true,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/admin/discount-codes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error('Failed to create discount code');

            toast.success('Discount code created successfully!');
            router.push('/admin/discount-codes');
        } catch (error) {
            toast.error('Failed to create discount code');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    href="/admin/discount-codes"
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-white hover:bg-white/10"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white">Create Discount Code</h1>
                    <p className="mt-1 text-gray-400">Set up a new promotional code</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-lg font-semibold text-white">Basic Information</h2>

                    <div className="space-y-4">
                        {/* Code */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">
                                Code * <span className="text-xs text-gray-500">(will be converted to uppercase)</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 font-mono text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                placeholder="EARLY10"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Description</label>
                            <textarea
                                rows={2}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                placeholder="Early bird discount for first 100 registrations"
                            />
                        </div>
                    </div>
                </div>

                {/* Discount Details */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-lg font-semibold text-white">Discount Details</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {/* Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Discount Type *</label>
                            <select
                                required
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-orange-500 focus:outline-none"
                            >
                                <option value="PERCENTAGE">Percentage</option>
                                <option value="FIXED_AMOUNT">Fixed Amount</option>
                            </select>
                        </div>

                        {/* Value */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">
                                Value * {formData.type === 'PERCENTAGE' ? '(%)' : '(₹)'}
                            </label>
                            <input
                                type="number"
                                required
                                step="0.01"
                                min="0"
                                value={formData.value}
                                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                placeholder={formData.type === 'PERCENTAGE' ? '10' : '100'}
                            />
                        </div>

                        {/* Min Amount */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">
                                Minimum Amount (₹) <span className="text-xs text-gray-500">(optional)</span>
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.minAmount}
                                onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                placeholder="500"
                            />
                        </div>

                        {/* Max Discount (for percentage) */}
                        {formData.type === 'PERCENTAGE' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300">
                                    Maximum Discount (₹) <span className="text-xs text-gray-500">(optional)</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.maxDiscount}
                                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                    placeholder="200"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Usage Limits */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-lg font-semibold text-white">Usage Limits</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {/* Total Usage Limit */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">
                                Total Usage Limit <span className="text-xs text-gray-500">(leave empty for unlimited)</span>
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={formData.usageLimit}
                                onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                placeholder="100"
                            />
                        </div>

                        {/* Per User Limit */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">
                                Per User Limit <span className="text-xs text-gray-500">(leave empty for unlimited)</span>
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={formData.perUserLimit}
                                onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-orange-500 focus:outline-none"
                                placeholder="1"
                            />
                        </div>
                    </div>
                </div>

                {/* Validity Period */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-lg font-semibold text-white">Validity Period</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {/* Valid From */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Valid From *</label>
                            <input
                                type="datetime-local"
                                required
                                value={formData.validFrom}
                                onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-orange-500 focus:outline-none"
                            />
                        </div>

                        {/* Valid Until */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Valid Until *</label>
                            <input
                                type="datetime-local"
                                required
                                value={formData.validUntil}
                                onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Status */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={formData.active}
                            onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                            className="h-5 w-5 rounded border-white/10 bg-white/5 text-orange-500 focus:ring-2 focus:ring-orange-500/20"
                        />
                        <div>
                            <span className="font-semibold text-white">Active</span>
                            <p className="text-sm text-gray-400">Code can be used immediately if active</p>
                        </div>
                    </label>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-semibold text-white hover:from-orange-600 hover:to-red-600 disabled:opacity-50"
                    >
                        <Save className="h-5 w-5" />
                        {loading ? 'Creating...' : 'Create Code'}
                    </button>
                    <Link
                        href="/admin/discount-codes"
                        className="rounded-lg border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}
