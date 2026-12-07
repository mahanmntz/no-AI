import { z } from 'zod';

// [Step 07: Validation & Error Handling] Zod schemas for booking creation & pagination
export const createBookingSchema = z.object({
  body: z.object({
    resourceId: z.string().trim().min(1, 'resourceId is required').max(64),
    slotStart: z
      .string()
      .datetime({ message: 'slotStart must be a valid ISO-8601 datetime' }),
    amount: z
      .number({ invalid_type_error: 'amount must be a number' })
      .positive('amount must be greater than 0'),
  }),
});

export const listBookingsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.enum(['confirmed', 'cancelled']).optional(),
    resourceId: z.string().trim().min(1).optional(),
    sortBy: z.enum(['createdAt', 'slotStart']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});
