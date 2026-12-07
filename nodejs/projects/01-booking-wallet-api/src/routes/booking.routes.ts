import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { requireAuth, requireRole } from '../middlewares/auth.middleware';
import { idempotencyMiddleware } from '../middlewares/idempotency.middleware';
import { validate } from '../middlewares/validate.middleware';
import { BookingRepository } from '../repositories/booking.repository';
import { WalletRepository } from '../repositories/wallet.repository';
import { BookingService } from '../services/booking.service';
import { asyncHandler } from '../utils/asyncHandler';
import {
  createBookingSchema,
  listBookingsSchema,
} from '../validators/booking.validator';

// [Step 14: Layered Architecture] Route -> Middleware -> Controller wiring for /api/v1/bookings
const bookingRouter = Router();

const bookingService = new BookingService(
  new BookingRepository(),
  new WalletRepository()
);
const bookingController = new BookingController(bookingService);

bookingRouter.use(requireAuth);
bookingRouter.post(
  '/',
  idempotencyMiddleware,
  validate(createBookingSchema),
  asyncHandler(bookingController.create)
);
bookingRouter.get(
  '/',
  validate(listBookingsSchema),
  asyncHandler(bookingController.listMine)
);
bookingRouter.get(
  '/all',
  requireRole('admin'),
  validate(listBookingsSchema),
  asyncHandler(bookingController.listAll)
);
bookingRouter.patch('/:id/cancel', asyncHandler(bookingController.cancel));

export { bookingRouter };
