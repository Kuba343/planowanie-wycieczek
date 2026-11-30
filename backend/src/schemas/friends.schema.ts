import { z } from 'zod';

export const sendFriendRequestSchema = z.object({
  receiverId: z.number().int().positive('Nieprawidłowy identyfikator użytkownika'),
});

export const respondFriendRequestSchema = z.object({
  action: z.enum(['ACCEPT', 'REJECT']),
});