import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(req: NextRequest) {
    try {
        const session = await auth();

        if (session?.user?.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const users = await prisma.user.findMany({
            include: {
                preferences: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Define CSV Headers
        const headers = [
            'ID',
            'Name',
            'Email',
            'Phone',
            'Role',
            'Status',
            'Joined Date',
            'Gender',
            'DOB',
            'Nationality',
            'City',
            'State',
            'Country',
            'Pincode',
            'Blood Group',
            'Allergies',
            'Medical Conditions',
            'Medications',
            'Emergency Contact Name',
            'Emergency Contact Phone',
            'Emergency Contact Relation',
            'T-Shirt Size',
            'Running Category',
            'Organization',
            'Fitness Level',
            'Training Focus',
            'Sports Interests'
        ];

        // Map data to rows
        const rows = users.map(user => [
            user.id,
            user.name || 'Anonymous',
            user.email,
            user.phone || '',
            user.role,
            user.isActive ? 'Active' : 'Deactivated',
            user.createdAt.toISOString(),
            user.gender || '',
            user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : '',
            user.nationality || '',
            user.city || '',
            user.state || '',
            user.country || '',
            user.pincode || '',
            user.bloodGroup || '',
            user.allergies || '',
            user.medicalConditions || '',
            user.medications || '',
            user.emergencyContactName || '',
            user.emergencyContactPhone || '',
            user.emergencyContactRelation || '',
            user.tshirtSize || '',
            user.runningCategory || '',
            user.organization || '',
            user.preferences?.fitnessLevel || '',
            user.preferences?.trainingFocus || '',
            (user.preferences?.sports || []).join('; ')
        ]);

        // Escape double quotes and wrap each cell in quotes
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const filename = `users-export-${new Date().toISOString().split('T')[0]}.csv`;

        return new NextResponse(csvContent, {
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });

    } catch (error: any) {
        console.error('User export error:', error);
        return NextResponse.json({ error: 'Failed to export users' }, { status: 500 });
    }
}
