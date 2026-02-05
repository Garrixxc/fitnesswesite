'use client';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border-4 border-charcoal/10" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-charcoal" />
        </div>
        <p className="animate-pulse text-sm font-medium text-charcoal/60">Loading...</p>
      </div>
    </div>
  );
}
