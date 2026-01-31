import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();

        // Update user with all comprehensive fields
        await prisma.user.update({
            where: { email: session.user.email },
            data: {
                // Basic Info
                name: body.name,
                phone: body.phone,
                dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
                gender: body.gender,
                nationality: body.nationality,

                // Address
                addressLine1: body.addressLine1,
                addressLine2: body.addressLine2,
                city: body.city,
                state: body.state,
                country: body.country,
                pincode: body.pincode,

                // Emergency Contact
                emergencyContactName: body.emergencyContactName,
                emergencyContactPhone: body.emergencyContactPhone,
                emergencyContactRelation: body.emergencyContactRelation,

                // Medical
                bloodGroup: body.bloodGroup,
                medicalConditions: body.medicalConditions,
                allergies: body.allergies,
                medications: body.medications,

                // ID Proof
                idProofType: body.idProofType,
                idProofNumber: body.idProofNumber,

                // Race Preferences
                tshirtSize: body.tshirtSize,
                runningCategory: body.runningCategory,

                // Professional
                occupation: body.occupation,
                organization: body.organization,
            },
        });

        revalidatePath('/profile');
        return NextResponse.json({ ok: true });
    } catch (e: any) {
        console.error(e);
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }
}

// Keep PATCH for backward compatibility
export async function PATCH(req: Request) {
    return PUT(req);
}
