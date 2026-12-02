// src/lib/cricket.ts
// Player questionnaire for cricket events (box cricket auction leagues etc.).
// Answers are stored in Registration.formAnswers.

import { z } from 'zod';

export const PLAYER_ROLES = [
  { value: 'BATSMAN', label: 'Batsman' },
  { value: 'BOWLER', label: 'Bowler' },
  { value: 'ALL_ROUNDER', label: 'All-rounder' },
  { value: 'WICKET_KEEPER', label: 'Wicket-keeper' },
] as const;

export const BATTING_HANDS = [
  { value: 'RIGHT', label: 'Right-hand bat' },
  { value: 'LEFT', label: 'Left-hand bat' },
] as const;

export const BOWLING_STYLES = [
  { value: 'NONE', label: "Don't bowl" },
  { value: 'RIGHT_ARM_FAST', label: 'Right-arm pace' },
  { value: 'LEFT_ARM_FAST', label: 'Left-arm pace' },
  { value: 'RIGHT_ARM_SPIN', label: 'Right-arm spin' },
  { value: 'LEFT_ARM_SPIN', label: 'Left-arm spin' },
] as const;

export const TSHIRT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] as const;

const values = <T extends readonly { value: string }[]>(arr: T) =>
  arr.map((o) => o.value) as [T[number]['value'], ...T[number]['value'][]];

export const CricketAnswersSchema = z.object({
  role: z.enum(values(PLAYER_ROLES)),
  battingHand: z.enum(values(BATTING_HANDS)),
  bowlingStyle: z.enum(values(BOWLING_STYLES)),
  tshirtSize: z.enum(TSHIRT_SIZES),
  jerseyName: z.string().trim().min(1, 'Jersey name is required').max(14, 'Max 14 characters'),
  jerseyNumber: z.coerce.number().int().min(0).max(999),
  society: z.string().trim().min(2, 'Society / wing is required').max(120),
  experience: z.string().trim().max(300).optional().default(''),
});

export type CricketAnswers = z.infer<typeof CricketAnswersSchema>;

export const CricketRegistrationSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(80),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, '').replace(/^\+?91/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number')),
  age: z.coerce.number().int().min(10, 'Minimum age is 10').max(80),
  emergencyContact: z.string().trim().min(5, 'Emergency contact is required').max(120),
  photoUrl: z.string().url('Please upload your photo'),
  answers: CricketAnswersSchema,
});

export type CricketRegistrationInput = z.infer<typeof CricketRegistrationSchema>;

const labelMap = (arr: readonly { value: string; label: string }[]) =>
  Object.fromEntries(arr.map((o) => [o.value, o.label])) as Record<string, string>;

export const ROLE_LABEL = labelMap(PLAYER_ROLES);
export const BATTING_LABEL = labelMap(BATTING_HANDS);
export const BOWLING_LABEL = labelMap(BOWLING_STYLES);
