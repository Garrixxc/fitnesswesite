import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { ProfilePageClient } from './ProfilePageClient';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/signin?callbackUrl=/profile');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      phone: true,
      dateOfBirth: true,
      gender: true,
      nationality: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      state: true,
      country: true,
      pincode: true,
      emergencyContactName: true,
      emergencyContactPhone: true,
      emergencyContactRelation: true,
      bloodGroup: true,
      medicalConditions: true,
      allergies: true,
      medications: true,
      idProofType: true,
      idProofNumber: true,
      tshirtSize: true,
      runningCategory: true,
      occupation: true,
      organization: true,
      preferences: true,
      registrations: {
        include: {
          event: {
            select: {
              id: true,
              slug: true,
              title: true,
              startDate: true,
              city: true,
              location: true,
              sport: true,
              coverImage: true,
            },
          },
          registrationOption: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  });

  if (!user) {
    redirect('/signin');
  }

  // Calculate profile completeness
  function calculateCompleteness(preferences: any): number {
    if (!preferences) return 0;

    let filled = 0;
    const total = 7;

    if (preferences.displayName) filled++;
    if (preferences.homeCity) filled++;
    if (preferences.sports && preferences.sports.length > 0) filled++;
    if (preferences.goal) filled++;
    if (preferences.fitnessLevel) filled++;
    if (preferences.eventTypesBySport && Object.keys(preferences.eventTypesBySport).length > 0) filled++;
    if (preferences.notifications) filled++;

    return Math.round((filled / total) * 100);
  }

  const preferences = user.preferences ? {
    displayName: user.preferences.displayName,
    homeCity: user.preferences.homeCity,
    sports: user.preferences.sports,
    eventTypesBySport: (user.preferences.eventTypesBySport as Record<string, string[]>) || {},
    goal: user.preferences.goal,
    fitnessLevel: user.preferences.fitnessLevel,
    notifications: (user.preferences.notifications as {
      newEventsInCity: boolean;
      newEventsInSports: boolean;
      featuredEvents: boolean;
    }) || {
      newEventsInCity: true,
      newEventsInSports: true,
      featuredEvents: false,
    },
    availability: user.preferences.availability,
    mantra: user.preferences.mantra,
    isPublic: user.preferences.isPublic,
    publicProfileSlug: user.preferences.publicProfileSlug,
    trainingFocus: user.preferences.trainingFocus,
    monthIntention: user.preferences.monthIntention,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString() : null,
    gender: user.gender,
    nationality: user.nationality,
    addressLine1: user.addressLine1,
    addressLine2: user.addressLine2,
    city: user.city,
    state: user.state,
    country: user.country,
    pincode: user.pincode,
    emergencyContactName: user.emergencyContactName,
    emergencyContactPhone: user.emergencyContactPhone,
    emergencyContactRelation: user.emergencyContactRelation,
    bloodGroup: user.bloodGroup,
    medicalConditions: user.medicalConditions,
    allergies: user.allergies,
    medications: user.medications,
    idProofType: user.idProofType,
    idProofNumber: user.idProofNumber,
    tshirtSize: user.tshirtSize,
    runningCategory: user.runningCategory,
    occupation: user.occupation,
    organization: user.organization,
  } : {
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
    phone: user.phone,
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString() : null,
    gender: user.gender,
    nationality: user.nationality,
    addressLine1: user.addressLine1,
    addressLine2: user.addressLine2,
    city: user.city,
    state: user.state,
    country: user.country,
    pincode: user.pincode,
    emergencyContactName: user.emergencyContactName,
    emergencyContactPhone: user.emergencyContactPhone,
    emergencyContactRelation: user.emergencyContactRelation,
    bloodGroup: user.bloodGroup,
    medicalConditions: user.medicalConditions,
    allergies: user.allergies,
    medications: user.medications,
    idProofType: user.idProofType,
    idProofNumber: user.idProofNumber,
    tshirtSize: user.tshirtSize,
    runningCategory: user.runningCategory,
    occupation: user.occupation,
    organization: user.organization,
  };

  const completeness = calculateCompleteness(preferences);

  return (
    <ProfilePageClient
      initialUser={{
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString() : null,
        gender: user.gender,
        nationality: user.nationality,
        addressLine1: user.addressLine1,
        addressLine2: user.addressLine2,
        city: user.city,
        state: user.state,
        country: user.country,
        pincode: user.pincode,
        emergencyContactName: user.emergencyContactName,
        emergencyContactPhone: user.emergencyContactPhone,
        emergencyContactRelation: user.emergencyContactRelation,
        bloodGroup: user.bloodGroup,
        medicalConditions: user.medicalConditions,
        allergies: user.allergies,
        medications: user.medications,
        idProofType: user.idProofType,
        idProofNumber: user.idProofNumber,
        tshirtSize: user.tshirtSize,
        runningCategory: user.runningCategory,
        occupation: user.occupation,
        organization: user.organization,
      }}
      initialPreferences={preferences}
      initialCompleteness={completeness}
      registrations={user.registrations.map(reg => ({
        id: reg.id,
        status: reg.status as 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'WAITLISTED',
        createdAt: reg.createdAt.toISOString(),
        registrationOption: reg.registrationOption,
        event: {
          ...reg.event,
          startDate: reg.event.startDate.toISOString(),
        },
      }))}
    />
  );
}
