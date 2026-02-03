'use client';

export function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]">
            <div className="flex flex-col items-center gap-4">
                {/* Spinner */}
                <div className="relative h-16 w-16">
                    <div className="absolute inset-0 rounded-full border-4 border-[#1E293B]" />
                    <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-primary" />
                </div>

                {/* Loading text */}
                <p className="text-sm font-medium text-white/60 animate-pulse">Loading...</p>
            </div>
        </div>
    );
}
