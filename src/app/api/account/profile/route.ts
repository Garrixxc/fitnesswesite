import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

// Calculate profile completeness percentage
function calculateCompleteness(preferences: any): number {
    if (!preferences) return 0;

    let filled = 0;
    const total = 7; // Total important fields

    if (preferences.displayName) filled++;
    if (preferences.homeCity) filled++;
    if (preferences.sports && preferences.sports.length > 0) filled++;
    if (preferences.goal) filled++;
    if (preferences.fitnessLevel) filled++;
    if (preferences.eventTypesBySport && Object.keys(preferences.eventTypesBySport).length > 0) filled++;
    if (preferences.notifications) filled++;

    return Math.round((filled / total) * 100);
}

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: {
                id: true,
                email: true,
                name: true,
                image: true,
                preferences: true,
                savedEvents: {
                    include: {
                        event: {
                            select: {
                                id: true,
                                slug: true,
                                title: true,
                                sport: true,
                                startDate: true,
                                location: true,
                                city: true,
                                coverImage: true,
                            },
                        },
                    },
                    orderBy: {
                        event: {
                            startDate: 'asc',
                        },
                    },
                },
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const completeness = calculateCompleteness(user.preferences);

        // Find next upcoming event from saved events
        const now = new Date();
        const nextEvent = user.savedEvents.find(
            (se) => new Date(se.event.startDate) > now
        )?.event || null;

        return NextResponse.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                image: user.image,
            },
            preferences: user.preferences || {
                displayName: user.name,
                homeCity: null,
                sports: [],
                eventTypesBySport: {},
                goal: null,
                fitnessLevel: null,
                notifications: {
                    newEventsInCity: true,
                    newEventsInSports: true,
                    featuredEvents: false,
                },
                availability: [],
                mantra: null,
                isPublic: false,
                publicProfileSlug: null,
                trainingFocus: null,
                monthIntention: null,
            },
            savedEvents: user.savedEvents,
            nextEvent,
            completeness,
        });
    } catch (e: any) {
        console.error('GET /api/account/profile error:', e);
        return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();

        // Validate required fields
        if (body.sports && !Array.isArray(body.sports)) {
            return NextResponse.json({ error: 'Sports must be an array' }, { status: 400 });
        }

        if (body.availability && !Array.isArray(body.availability)) {
            return NextResponse.json({ error: 'Availability must be an array' }, { status: 400 });
        }

        // Get user ID
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true, name: true },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Generate public profile slug if making profile public and no slug exists
        let publicProfileSlug = body.publicProfileSlug;
        if (body.isPublic && !publicProfileSlug) {
            const baseName = (body.displayName || user.name || 'athlete')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const randomSuffix = Math.random().toString(36).substring(2, 8);
            publicProfileSlug = `${baseName}-${randomSuffix}`;
        }

        // Update User and Upsert preferences
        const [updatedUser, preferences] = await prisma.$transaction([
            prisma.user.update({
                where: { id: user.id },
                data: {
                    phone: body.phone,
                    dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
                    gender: body.gender,
                    nationality: body.nationality,
                    addressLine1: body.addressLine1,
                    addressLine2: body.addressLine2,
                    city: body.city,
                    state: body.state,
                    country: body.country,
                    pincode: body.pincode,
                    emergencyContactName: body.emergencyContactName,
                    emergencyContactPhone: body.emergencyContactPhone,
                    emergencyContactRelation: body.emergencyContactRelation,
                    bloodGroup: body.bloodGroup,
                    medicalConditions: body.medicalConditions,
                    allergies: body.allergies,
                    medications: body.medications,
                    idProofType: body.idProofType,
                    idProofNumber: body.idProofNumber,
                    tshirtSize: body.tshirtSize,
                    runningCategory: body.runningCategory,
                    occupation: body.occupation,
                    organization: body.organization,
                }
            }),
            prisma.userPreferences.upsert({
                where: { userId: user.id },
                create: {
                    userId: user.id,
                    displayName: body.displayName || null,
                    homeCity: body.homeCity || null,
                    sports: body.sports || [],
                    eventTypesBySport: body.eventTypesBySport || {},
                    goal: body.goal || null,
                    fitnessLevel: body.fitnessLevel || null,
                    notifications: body.notifications || {
                        newEventsInCity: true,
                        newEventsInSports: true,
                        featuredEvents: false,
                    },
                    availability: body.availability || [],
                    mantra: body.mantra || null,
                    isPublic: body.isPublic || false,
                    publicProfileSlug: publicProfileSlug || null,
                    trainingFocus: body.trainingFocus || null,
                    monthIntention: body.monthIntention || null,
                },
                update: {
                    displayName: body.displayName,
                    homeCity: body.homeCity,
                    sports: body.sports,
                    eventTypesBySport: body.eventTypesBySport,
                    goal: body.goal,
                    fitnessLevel: body.fitnessLevel,
                    notifications: body.notifications,
                    availability: body.availability,
                    mantra: body.mantra,
                    isPublic: body.isPublic,
                    publicProfileSlug: body.isPublic ? publicProfileSlug : null,
                    trainingFocus: body.trainingFocus,
                    monthIntention: body.monthIntention,
                },
            })
        ]);

        const completeness = calculateCompleteness(preferences);

        revalidatePath('/profile');

        return NextResponse.json({
            ok: true,
            preferences,
            completeness,
        });
    } catch (e: any) {
        console.error('PUT /api/account/profile error:', e);
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }
}

// Keep PATCH for backward compatibility
export async function PATCH(req: Request) {
    return PUT(req);
}
