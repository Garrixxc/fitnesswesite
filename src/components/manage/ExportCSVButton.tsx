'use client';

import { Download } from 'lucide-react';

interface ExportCSVButtonProps {
    data: Record<string, any>[];
    filename: string;
}

export function ExportCSVButton({ data, filename }: ExportCSVButtonProps) {
    const exportToCSV = () => {
        if (!data || data.length === 0) return;

        // Define headers
        const headers = [
            'Name',
            'Email',
            'Phone',
            'Age',
            'Gender',
            'City',
            'Emergency Contact',
            'Status',
            'Bib Number',
            'Category',
            'Amount PAID',
            'Registration Date'
        ];

        // Map data to rows
        const rows = data.map(reg => [
            `"${reg.name || ''}"`,
            `"${reg.email || ''}"`,
            `"${reg.phone || ''}"`,
            reg.age || '',
            `"${reg.gender || ''}"`,
            `"${reg.city || ''}"`,
            `"${reg.emergencyContact || ''}"`,
            reg.status || '',
            `"${reg.bibNumber || ''}"`,
            `"${reg.registrationOption?.name || 'Standard'}"`,
            reg.payment?.amount || 0,
            new Date(reg.createdAt).toLocaleDateString()
        ]);

        // Create CSV content
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <button
            onClick={exportToCSV}
            className="flex items-center gap-2 text-sm font-bold text-charcoal bg-white border-2 border-charcoal/10 rounded-xl px-4 py-2.5 hover:bg-light-grey transition-all shadow-sm"
        >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
        </button>
    );
}
