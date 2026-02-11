'use client';

import { useState } from 'react';
import { Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DeleteButtonProps {
  id: string;
  endpoint: string;
  itemName: string;
  onSuccess?: () => void;
}

export function DeleteButton({ id, endpoint, itemName, onSuccess }: DeleteButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);

    try {
      const response = await fetch(`${endpoint}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete');
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.refresh();
      }
      setShowConfirm(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setDeleting(false);
    }
  };

  if (showConfirm) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/20 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl border border-charcoal/10 bg-white p-6 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading text-lg font-bold text-charcoal">Confirm Deletion</h3>
              <p className="mt-2 text-sm text-charcoal/70">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-charcoal">{itemName}</span>? This action cannot
                be undone.
              </p>
              {error && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setShowConfirm(false)}
              disabled={deleting}
              className="flex-1 rounded-xl border border-charcoal/20 bg-white px-4 py-2.5 font-medium text-charcoal transition-colors hover:bg-light-grey disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 font-medium text-white transition-all hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </span>
              ) : (
                'Delete'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-600 transition-all hover:bg-red-100"
      title="Delete"
    >
      <Trash2 className="h-5 w-5" />
    </button>
  );
}
