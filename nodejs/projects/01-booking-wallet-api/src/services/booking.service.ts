import {
  BookingListFilter,
  BookingRecord,
  IBookingRepository,
} from '../repositories/booking.repository';
import { IWalletRepository } from '../repositories/wallet.repository';
import { AuthUser, PaginationMeta } from '../types/api';
import { AppError } from '../utils/appError';
import { defaultTransactionRunner, TransactionRunner } from './auth.service';

export interface CreateBookingDto {
  resourceId: string;
  slotStart: Date;
  amount: number;
}

export interface PaginatedBookings {
  items: BookingRecord[];
  meta: PaginationMeta;
}

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

// [Step 09: Relations & Business Logic] & [Step 13: Clean Code & SOLID]
// Constructor-injected dependencies for clean unit testing & transactional orchestration
export class BookingService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly walletRepo: IWalletRepository,
    private readonly runInTransaction: TransactionRunner = defaultTransactionRunner
  ) {}

  async createBooking(userId: string, dto: CreateBookingDto): Promise<BookingRecord> {
    if (dto.amount <= 0) {
      throw new AppError('Booking amount must be greater than 0', 400, 'INVALID_AMOUNT');
    }

    try {
      return await this.runInTransaction(async (session) => {
        // 1. Atomically deduct balance only if balance >= amount
        const debitedWallet = await this.walletRepo.debitAtomic(
          userId,
          dto.amount,
          session
        );
        if (!debitedWallet) {
          throw new AppError(
            'Insufficient wallet balance',
            400,
            'INSUFFICIENT_BALANCE'
          );
        }

        // 2. Create confirmed booking (protected by Partial Unique Index)
        return this.bookingRepo.create(
          {
            userId,
            resourceId: dto.resourceId,
            slotStart: dto.slotStart,
            amount: dto.amount,
          },
          session
        );
      });
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new AppError(
          'This slot is already booked',
          409,
          'SLOT_ALREADY_BOOKED'
        );
      }
      throw err;
    }
  }

  async listBookings(filter: BookingListFilter): Promise<PaginatedBookings> {
    const { items, total } = await this.bookingRepo.findPaginated(filter);
    const totalPages = Math.max(1, Math.ceil(total / filter.limit));

    return {
      items,
      meta: {
        page: filter.page,
        limit: filter.limit,
        total,
        totalPages,
      },
    };
  }

  async cancelBooking(bookingId: string, actor: AuthUser): Promise<BookingRecord> {
    return this.runInTransaction(async (session) => {
      const existing = await this.bookingRepo.findById(bookingId, session);
      if (!existing) {
        throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
      }

      const isOwner = existing.userId.toString() === actor.userId;
      if (!isOwner && actor.role !== 'admin') {
        throw new AppError(
          'You are not allowed to cancel this booking',
          403,
          'FORBIDDEN'
        );
      }

      // Atomic transition from confirmed -> cancelled prevents double-refund races
      const cancelled = await this.bookingRepo.cancelAtomic(bookingId, session);
      if (!cancelled) {
        throw new AppError(
          'Booking is already cancelled',
          409,
          'ALREADY_CANCELLED'
        );
      }

      await this.walletRepo.credit(
        existing.userId.toString(),
        existing.amount,
        session
      );

      return cancelled;
    });
  }
}
