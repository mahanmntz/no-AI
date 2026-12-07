import { Router } from 'express';
import { z } from 'zod';
import {
  asyncHandler,
  idempotencyMiddleware,
  requireAuth,
  requireRole,
  validate,
} from '../middleware';
import { BookingStatus } from '../models';
import { cancelBooking, createBooking, listBookings } from '../services/booking.service';

const createBookingSchema = z.object({
  body: z.object({
    resourceId: z.string().trim().min(1).max(64),
    slotStart: z.string().datetime(),
    amount: z.number().positive(),
  }),
});

const listBookingsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.enum(['confirmed', 'cancelled']).optional(),
    resourceId: z.string().trim().min(1).optional(),
  }),
});

// [Step 14: Layered Architecture] Booking endpoints with Auth, RBAC, Idempotency & Zod
export const bookingRouter = Router();
bookingRouter.use(requireAuth);

bookingRouter.post(
  '/',
  idempotencyMiddleware,
  validate(createBookingSchema),
  asyncHandler(async (req, res) => {
    const data = await createBooking(req.user!.userId, {
      resourceId: req.body.resourceId,
      slotStart: new Date(req.body.slotStart),
      amount: req.body.amount,
    });
    res.status(201).json({ success: true, data });
  })
);

bookingRouter.get(
  '/',
  validate(listBookingsSchema),
  asyncHandler(async (req, res) => {
    const q = req.query as unknown as {
      page: number;
      limit: number;
      status?: BookingStatus;
      resourceId?: string;
    };
    const { items, meta } = await listBookings({ ...q, userId: req.user!.userId });
    res.status(200).json({ success: true, data: items, meta });
  })
);

bookingRouter.get(
  '/all',
  requireRole('admin'),
  validate(listBookingsSchema),
  asyncHandler(async (req, res) => {
    const q = req.query as unknown as {
      page: number;
      limit: number;
      status?: BookingStatus;
      resourceId?: string;
    };
    const { items, meta } = await listBookings(q);
    res.status(200).json({ success: true, data: items, meta });
  })
);

bookingRouter.patch(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const data = await cancelBooking(req.params.id, req.user!);
    res.status(200).json({ success: true, data });
  })
);
