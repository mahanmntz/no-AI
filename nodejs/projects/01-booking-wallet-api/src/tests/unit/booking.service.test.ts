import mongoose from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import {
  BookingRecord,
  IBookingRepository,
} from '../../repositories/booking.repository';
import { IWalletRepository } from '../../repositories/wallet.repository';
import { TransactionRunner } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';

const passthroughTx: TransactionRunner = async (work) => work(undefined);

function createMockBookingRepo(
  overrides: Partial<IBookingRepository> = {}
): IBookingRepository {
  return {
    create: vi.fn(),
    findById: vi.fn(),
    findPaginated: vi.fn(),
    cancelAtomic: vi.fn(),
    ...overrides,
  };
}

function createMockWalletRepo(
  overrides: Partial<IWalletRepository> = {}
): IWalletRepository {
  return {
    createForUser: vi.fn(),
    findByUserId: vi.fn(),
    credit: vi.fn(),
    debitAtomic: vi.fn(),
    ...overrides,
  };
}

describe('BookingService (Unit)', () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const otherUserId = new mongoose.Types.ObjectId().toString();
  const bookingId = new mongoose.Types.ObjectId().toString();

  const sampleBooking: BookingRecord = {
    _id: new mongoose.Types.ObjectId(bookingId),
    userId: new mongoose.Types.ObjectId(userId),
    resourceId: 'room-101',
    slotStart: new Date('2026-12-10T10:00:00.000Z'),
    amount: 50,
    status: 'confirmed',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('throws 400 INSUFFICIENT_BALANCE when atomic debit returns null', async () => {
    const bookingRepo = createMockBookingRepo();
    const walletRepo = createMockWalletRepo({
      debitAtomic: vi.fn().mockResolvedValue(null),
    });
    const service = new BookingService(bookingRepo, walletRepo, passthroughTx);

    await expect(
      service.createBooking(userId, {
        resourceId: 'room-101',
        slotStart: new Date('2026-12-10T10:00:00.000Z'),
        amount: 50,
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      code: 'INSUFFICIENT_BALANCE',
    });

    expect(bookingRepo.create).not.toHaveBeenCalled();
  });

  it('maps MongoDB duplicate key error (11000) to 409 SLOT_ALREADY_BOOKED', async () => {
    const bookingRepo = createMockBookingRepo({
      create: vi.fn().mockRejectedValue({ code: 11000 }),
    });
    const walletRepo = createMockWalletRepo({
      debitAtomic: vi.fn().mockResolvedValue({ balance: 50 }),
    });
    const service = new BookingService(bookingRepo, walletRepo, passthroughTx);

    await expect(
      service.createBooking(userId, {
        resourceId: 'room-101',
        slotStart: new Date('2026-12-10T10:00:00.000Z'),
        amount: 50,
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      code: 'SLOT_ALREADY_BOOKED',
    });
  });

  it('forbids a non-owner regular user from cancelling someone else booking', async () => {
    const bookingRepo = createMockBookingRepo({
      findById: vi.fn().mockResolvedValue(sampleBooking),
    });
    const walletRepo = createMockWalletRepo();
    const service = new BookingService(bookingRepo, walletRepo, passthroughTx);

    await expect(
      service.cancelBooking(bookingId, {
        userId: otherUserId,
        email: 'other@example.com',
        role: 'user',
      })
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
    });
  });

  it('cancels booking and refunds wallet when requested by owner', async () => {
    const bookingRepo = createMockBookingRepo({
      findById: vi.fn().mockResolvedValue(sampleBooking),
      cancelAtomic: vi
        .fn()
        .mockResolvedValue({ ...sampleBooking, status: 'cancelled' }),
    });
    const walletRepo = createMockWalletRepo({
      credit: vi.fn().mockResolvedValue({ balance: 150 }),
    });
    const service = new BookingService(bookingRepo, walletRepo, passthroughTx);

    const result = await service.cancelBooking(bookingId, {
      userId,
      email: 'owner@example.com',
      role: 'user',
    });

    expect(result.status).toBe('cancelled');
    expect(walletRepo.credit).toHaveBeenCalledWith(userId, 50, undefined);
  });
});
