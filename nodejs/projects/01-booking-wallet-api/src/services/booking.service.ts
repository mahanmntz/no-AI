import mongoose from 'mongoose';
import { AppError, AuthUser } from '../middleware';
import { BookingModel, BookingStatus, WalletModel } from '../models';
import { runInTransaction } from './auth.service';

// [Step 09: Relations & Business Logic] & [Step 10: Transactions & Atomic Ops]
// Deduct wallet balance atomically AND create booking in one transaction
export async function createBooking(
  userId: string,
  input: { resourceId: string; slotStart: Date; amount: number }
) {
  if (input.amount <= 0) {
    throw new AppError('Booking amount must be greater than 0', 400, 'INVALID_AMOUNT');
  }

  try {
    return await runInTransaction(async (session) => {
      // [Step 11: Race Conditions] Atomic debit: only deducts if balance >= amount
      const debited = await WalletModel.findOneAndUpdate(
        { userId, balance: { $gte: input.amount } },
        { $inc: { balance: -input.amount } },
        { new: true, session }
      ).lean();

      if (!debited) {
        throw new AppError('Insufficient wallet balance', 400, 'INSUFFICIENT_BALANCE');
      }

      // Protected by Partial Unique Index on (resourceId, slotStart) where status = 'confirmed'
      const [booking] = await BookingModel.create(
        [{ userId, resourceId: input.resourceId, slotStart: input.slotStart, amount: input.amount }],
        { session }
      );
      return booking.toObject();
    });
  } catch (err: unknown) {
    if ((err as { code?: number })?.code === 11000) {
      throw new AppError('This slot is already booked', 409, 'SLOT_ALREADY_BOOKED');
    }
    throw err;
  }
}

// [Step 03: REST API Design] & [Step 08: Async & Promises] Paginated listing with Promise.all
export async function listBookings(filter: {
  userId?: string;
  status?: BookingStatus;
  resourceId?: string;
  page: number;
  limit: number;
}) {
  const query: Record<string, unknown> = {};
  if (filter.userId) query.userId = filter.userId;
  if (filter.status) query.status = filter.status;
  if (filter.resourceId) query.resourceId = filter.resourceId;

  const skip = (filter.page - 1) * filter.limit;

  const [items, total] = await Promise.all([
    BookingModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(filter.limit).lean(),
    BookingModel.countDocuments(query),
  ]);

  return {
    items,
    meta: {
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / filter.limit)),
    },
  };
}

// [Step 10: Transactions] & [Step 11: Race Conditions] Cancel booking & refund atomically
export async function cancelBooking(bookingId: string, actor: AuthUser) {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  return runInTransaction(async (session) => {
    const existing = await BookingModel.findById(bookingId).session(session).lean();
    if (!existing) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }

    const isOwner = existing.userId.toString() === actor.userId;
    if (!isOwner && actor.role !== 'admin') {
      throw new AppError('You are not allowed to cancel this booking', 403, 'FORBIDDEN');
    }

    // Atomic status transition prevents double-refund on concurrent cancel clicks
    const cancelled = await BookingModel.findOneAndUpdate(
      { _id: bookingId, status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true, session }
    ).lean();

    if (!cancelled) {
      throw new AppError('Booking is already cancelled', 409, 'ALREADY_CANCELLED');
    }

    await WalletModel.findOneAndUpdate(
      { userId: existing.userId },
      { $inc: { balance: existing.amount } },
      { session }
    );

    return cancelled;
  });
}
