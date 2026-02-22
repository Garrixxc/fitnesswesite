'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Scale, Ruler, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface FitnessProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (profile: any) => void;
}

export function FitnessProfileModal({ isOpen, onClose, onSuccess }: FitnessProfileModalProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        age: '',
        heightCm: '',
        weightKg: '',
        sex: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/profile/fitness', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error('Failed to save profile');

            const data = await res.json();
            onSuccess(data.profile);
            onClose();
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Failed to save profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
                    >
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-charcoal">Complete Your Profile</h2>
                                    <p className="text-charcoal/60 mt-1">We need this to estimate your calorie burn accurately.</p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-light-grey rounded-full transition-colors"
                                >
                                    <X className="h-5 w-5 text-charcoal/40" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="age">Age</Label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/30" />
                                            <Input
                                                id="age"
                                                type="number"
                                                placeholder="e.g. 25"
                                                className="pl-10"
                                                required
                                                value={formData.age}
                                                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="sex">Sex</Label>
                                        <Select
                                            value={formData.sex}
                                            onValueChange={(value) => setFormData({ ...formData, sex: value })}
                                        >
                                            <SelectTrigger id="sex">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-charcoal/30" />
                                                    <SelectValue placeholder="Select" />
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="MALE">Male</SelectItem>
                                                <SelectItem value="FEMALE">Female</SelectItem>
                                                <SelectItem value="OTHER">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="heightCm">Height (cm)</Label>
                                        <div className="relative">
                                            <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/30" />
                                            <Input
                                                id="heightCm"
                                                type="number"
                                                placeholder="e.g. 175"
                                                className="pl-10"
                                                required
                                                value={formData.heightCm}
                                                onChange={(e) => setFormData({ ...formData, heightCm: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="weightKg">Weight (kg)</Label>
                                        <div className="relative">
                                            <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/30" />
                                            <Input
                                                id="weightKg"
                                                type="number"
                                                step="0.1"
                                                placeholder="e.g. 70.5"
                                                className="pl-10"
                                                required
                                                value={formData.weightKg}
                                                onChange={(e) => setFormData({ ...formData, weightKg: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex flex-col gap-3">
                                    <Button
                                        type="submit"
                                        className="w-full rounded-full py-6 text-lg font-bold"
                                        disabled={loading}
                                    >
                                        {loading ? 'Saving...' : 'Start Workout'}
                                    </Button>
                                    <p className="text-center text-xs text-charcoal/40">
                                        Your weight data is used only for private calorie calculations and is not shared.
                                    </p>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
