import mongoose, { ClientSession, FilterQuery } from 'mongoose';
import { BookingModel, BookingStatus, IBooking } from '../models/booking.model';

export interface BookingRecord {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resourceId: string;
  slotStart: Date;
  amount: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingInput {
  userId: string;
  resourceId: string;
  slotStart: Date;
  amount: number;
}

export interface BookingListFilter {
  userId?: string;
  status?: BookingStatus;
  resourceId?: string;
  page: number;
  limit: number;
  sortBy: 'createdAt' | 'slotStart';
  sortOrder: 'asc' | 'desc';
}

export interface IBookingRepository {
  create(input: CreateBookingInput, session?: ClientSession): Promise<BookingRecord>;
  findById(bookingId: string, session?: ClientSession): Promise<BookingRecord | null>;
  findPaginated(
    filter: BookingListFilter
  ): Promise<{ items: BookingRecord[]; total: number }>;
  cancelAtomic(
    bookingId: string,
    session?: ClientSession
  ): Promise<BookingRecord | null>;
}

export class BookingRepository implements IBookingRepository {
  async create(
    input: CreateBookingInput,
    session?: ClientSession
  ): Promise<BookingRecord> {
    const docs = await BookingModel.create(
      [
        {
          userId: new mongoose.Types.ObjectId(input.userId),
          resourceId: input.resourceId,
          slotStart: input.slotStart,
          amount: input.amount,
          status: 'confirmed',
        },
      ],
      session ? { session } : {}
    );
    const created: IBooking = docs[0];
    return {
      _id: created._id,
      userId: created.userId,
      resourceId: created.resourceId,
      slotStart: created.slotStart,
      amount: created.amount,
      status: created.status,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  }

  async findById(
    bookingId: string,
    session?: ClientSession
  ): Promise<BookingRecord | null> {
    if (!mongoose.isValidObjectId(bookingId)) {
      return null;
    }
    const query = BookingModel.findById(bookingId);
    if (session) {
      query.session(session);
    }
    return query.lean<BookingRecord>().exec();
  }

  async findPaginated(
    filter: BookingListFilter
  ): Promise<{ items: BookingRecord[]; total: number }> {
    const query: FilterQuery<IBooking> = {};
    if (filter.userId) {
      query.userId = new mongoose.Types.ObjectId(filter.userId);
    }
    if (filter.status) {
      query.status = filter.status;
    }
    if (filter.resourceId) {
      query.resourceId = filter.resourceId;
    }

    const skip = (filter.page - 1) * filter.limit;
    const sortDir = filter.sortOrder === 'asc' ? 1 : -1;

    const [items, total] = await Promise.all([
      BookingModel.find(query)
        .sort({ [filter.sortBy]: sortDir })
        .skip(skip)
        .limit(filter.limit)
        .lean<BookingRecord[]>()
        .exec(),
      BookingModel.countDocuments(query).exec(),
    ]);

    return { items, total };
  }

  // [Step 11: Race Conditions] Atomic status transition: only cancels if currently confirmed
  async cancelAtomic(
    bookingId: string,
    session?: ClientSession
  ): Promise<BookingRecord | null> {
    if (!mongoose.isValidObjectId(bookingId)) {
      return null;
    }
    return BookingModel.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(bookingId), status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true, session }
    )
      .lean<BookingRecord>()
      .exec();
  }
}
