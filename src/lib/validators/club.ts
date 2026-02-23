import { z } from 'zod';
import { Sport, ClubType, DataQualityStatus } from '../../generated/client';

export const ClubSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    tagline: z.string().optional().nullable(),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    logo: z.string().url('Invalid logo URL').optional().nullable(),
    coverImage: z.string().url('Invalid cover image URL').optional().nullable(),
    location: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    state: z.string().optional().nullable(),
    country: z.string().default('India'),
    primarySport: z.nativeEnum(Sport).default(Sport.RUN),
    clubType: z.nativeEnum(ClubType).default(ClubType.COMMUNITY),
    verified: z.boolean().default(false),
    website: z.string().url('Invalid website URL').optional().nullable(),
    joinUrl: z.string().url('Invalid join URL').optional().nullable(),
    instagram: z.string().optional().nullable(),
    facebook: z.string().optional().nullable(),
    twitter: z.string().optional().nullable(),
    strava: z.string().optional().nullable(),
    youtube: z.string().optional().nullable(),
    email: z.string().email('Invalid email address').optional().nullable(),
    phone: z.string().optional().nullable(),
    sourceUrls: z.array(z.string().url()).optional().nullable(),
    dataQualityStatus: z.nativeEnum(DataQualityStatus).default(DataQualityStatus.NEEDS_INPUT),
    featured: z.boolean().default(false),
});

export type ClubInput = z.infer<typeof ClubSchema>;

export const UpdateClubSchema = ClubSchema.partial();
