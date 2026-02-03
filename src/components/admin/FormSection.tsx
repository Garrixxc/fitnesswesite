import { ReactNode } from 'react';

interface FormSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
}

export function FormSection({ title, description, children }: FormSectionProps) {
    return (
        <div className="card-glass p-6">
            <div className="mb-6 border-b border-card-border pb-4">
                <h3 className="font-heading text-lg font-bold text-white">{title}</h3>
                {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
            </div>
            <div className="space-y-4">{children}</div>
        </div>
    );
}
