import { z } from 'zod';

export const depositSchema = z.object({
  body: z.object({
    amount: z
      .number({ invalid_type_error: 'Amount must be a number' })
      .positive('Amount must be greater than 0')
      .max(1_000_000, 'Amount exceeds single deposit limit'),
  }),
});
