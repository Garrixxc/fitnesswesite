import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(req: NextRequest, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const event = await prisma.event.findUnique({
            where: { slug: params.slug },
            include: {
                registrations: {
                    include: {
                        registrationOption: true,
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
            },
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        // Check access
        const isOrganizer = event.organizerId === session.user.id;
        const isAdmin = (session.user as any).role === 'ADMIN';

        if (!isOrganizer && !isAdmin) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Generate CSV
        const headers = [
            'Name',
            'Email',
            'Phone',
            'Age',
            'Gender',
            'City',
            'Emergency Contact',
            'Registration Category',
            'Status',
            'Registration Date',
        ];

        const rows = event.registrations.map(reg => [
            reg.name,
            reg.email,
            reg.phone,
            reg.age || '',
            reg.gender || '',
            reg.city || '',
            reg.emergencyContact || '',
            reg.registrationOption?.name || 'General',
            reg.status,
            new Date(reg.createdAt).toLocaleDateString('en-IN'),
        ]);

        const csv = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
        ].join('\n');

        // Set headers for download
        const filename = `${event.slug}-participants-${new Date().toISOString().split('T')[0]}.csv`;

        return new NextResponse(csv, {
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });

    } catch (error: any) {
        console.error('CSV export error:', error);
        return NextResponse.json({ error: 'Failed to export' }, { status: 500 });
    }
}
