// src/lib/validators/event.ts
import { z } from "zod";

// --- Sport enum values ---
const SPORT_VALUES = ["RUN", "CYCLING", "SWIM", "TRIATHLON", "TREK", "OTHER"] as const;

// Helper to handle empty strings as null for optional fields
const nullishString = z.preprocess((val) => (val === "" ? null : val), z.string().optional().nullable());
const optionalUrl = z.preprocess((val) => (val === "" ? null : val), z.string().url().optional().nullable());
const optionalEmail = z.preprocess((val) => (val === "" ? null : val), z.string().email().optional().nullable());
const optionalDate = z.preprocess(
    (val) => (val === "" || val === undefined ? null : val),
    z.string().refine((s) => !s || !isNaN(Date.parse(s)), { message: "Invalid date" }).optional().nullable()
);

// --- Create event schema ---
export const CreateEventSchema = z
    .object({
        title: z
            .string()
            .min(3, "Title must be at least 3 characters")
            .max(120, "Title must be 120 characters or less"),
        description: z
            .string()
            .min(5, "Description must be at least 5 characters")
            .max(10000),
        sport: z.enum(SPORT_VALUES),
        // Location
        location: z.string().min(2, "Location is required"),
        city: nullishString,
        state: nullishString,
        venue: nullishString,
        mapUrl: optionalUrl,
        // Dates
        startDate: z.string().refine((s) => !isNaN(Date.parse(s)), {
            message: "Invalid start date",
        }),
        endDate: optionalDate,
        registrationDeadline: optionalDate,
        // Media & links
        coverImage: nullishString,
        images: z.array(z.string()).optional().default([]),
        organizerWebsiteUrl: optionalUrl,
        // Organizer contact (auto-filled from user, but optional override for admin)
        organizerName: nullishString,
        organizerEmail: optionalEmail,
        organizerPhone: nullishString,
        // Metadata
        tags: z.array(z.string()).optional().default([]),
        capacity: z.number().int().positive().optional().nullable(),
        currency: z.string().optional().default("INR"),
        // Registration types (inline creation)
        registrationTypes: z
            .array(
                z.object({
                    name: z.string().min(1),
                    distanceKm: z.number().optional().nullable(),
                    price: z.number().int().nonnegative().default(0),
                    capacity: z.number().int().positive().optional().nullable(),
                })
            )
            .optional(),
    })
    .refine(
        (data) => {
            if (data.endDate) {
                return new Date(data.endDate) > new Date(data.startDate);
            }
            return true;
        },
        { message: "End date must be after start date", path: ["endDate"] }
    );

export type CreateEventInput = z.infer<typeof CreateEventSchema>;

// --- Update event schema (all optional) ---
export const UpdateEventSchema = z
    .object({
        title: z.string().min(3).max(120).optional(),
        description: z.string().min(5).max(10000).optional(),
        sport: z.enum(SPORT_VALUES).optional(),
        location: z.string().min(2).optional(),
        city: nullishString,
        state: nullishString,
        venue: nullishString,
        mapUrl: optionalUrl,
        startDate: z
            .string()
            .refine((s) => !isNaN(Date.parse(s)), { message: "Invalid start date" })
            .optional(),
        endDate: optionalDate,
        registrationDeadline: optionalDate,
        coverImage: nullishString,
        images: z.array(z.string()).optional(),
        organizerWebsiteUrl: optionalUrl,
        organizerName: nullishString,
        organizerEmail: optionalEmail,
        organizerPhone: nullishString,
        tags: z.array(z.string()).optional(),
        capacity: z.number().int().positive().optional().nullable(),
        currency: z.string().optional(),
        featured: z.boolean().optional(),
        // Registration types (inline update)
        registrationTypes: z
            .array(
                z.object({
                    id: z.string().optional(), // For existing ones
                    name: z.string().min(1).optional(),
                    distanceKm: z.number().optional().nullable(),
                    price: z.number().int().nonnegative().optional(),
                    capacity: z.number().int().positive().optional().nullable(),
                })
            )
            .optional(),
    })
    .refine(
        (data) => {
            if (data.startDate && data.endDate) {
                return new Date(data.endDate) > new Date(data.startDate);
            }
            return true;
        },
        { message: "End date must be after start date", path: ["endDate"] }
    );

export type UpdateEventInput = z.infer<typeof UpdateEventSchema>;

// --- Publish validation: ensures required fields are present ---
export const PUBLISH_REQUIRED_FIELDS = [
    "title",
    "sport",
    "location",
    "startDate",
    "description",
] as const;

export function validatePublishable(event: Record<string, unknown>): string[] {
    const missing: string[] = [];
    for (const field of PUBLISH_REQUIRED_FIELDS) {
        const val = event[field];
        if (val === null || val === undefined || val === "") {
            missing.push(field);
        }
    }
    return missing;
}

// --- Slug generator ---
export function generateSlug(title: string): string {
    const base = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const suffix = Math.random().toString(36).slice(2, 6);
    return `${base}-${suffix}`;
}
