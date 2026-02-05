import { ReactNode } from 'react';

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
      <div className="mb-6 border-b border-charcoal/10 pb-4">
        <h3 className="font-heading text-lg font-bold text-charcoal">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-charcoal/70">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
