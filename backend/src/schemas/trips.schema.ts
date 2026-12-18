import { z } from 'zod';

export const activitySchema = z.object({
  title: z.string().trim().min(1, 'Tytuł aktywności jest wymagany'),
  location: z.string().trim().default(''),
  description: z.string().trim().default(''),
  estimatedDurationMinutes: z.number().int().min(0).default(60),
});

export const createTripSchema = z.object({
  name: z.string().trim().min(3, 'Nazwa wycieczki musi mieć co najmniej 3 znaki'),
  destination: z.string().trim().min(2, 'Cel podróży jest wymagany'),
  description: z.string().trim().default(''),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  pricePerPerson: z.number().min(0),
  depositPerPerson: z.number().min(0).default(0),
  maxParticipants: z.number().int().positive('Maksymalna liczba uczestników musi być dodatnia'),
  confirmationDeadline: z.coerce.date(),
  imageUrl: z.string().url().optional().nullable(),
  categoryId: z.number().int().positive('Nieprawidłowa kategoria'),
  templateId: z.number().int().positive().optional(),
});

export const updateTripSchema = createTripSchema.partial().omit({ templateId: true });

export const upsertDaySchema = z.object({
  dayNumber: z.number().int().positive(),
  date: z.coerce.date().optional().nullable(),
  title: z.string().trim().min(1, 'Tytuł dnia jest wymagany'),
  activities: z.array(activitySchema).default([]),
});

export const inviteParticipantSchema = z.object({
  userId: z.number().int().positive('Nieprawidłowy identyfikator użytkownika'),
});

export const updateParticipantSchema = z.object({
  participationStatus: z
    .enum(['invited', 'interested', 'confirmed', 'declined', 'cancelled'])
    .optional(),
  depositStatus: z.enum(['unpaid', 'partial', 'paid']).optional(),
  depositPaid: z.number().min(0).optional(),
});
