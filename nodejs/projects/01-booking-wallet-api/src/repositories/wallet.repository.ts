import mongoose, { ClientSession } from 'mongoose';
import { WalletModel } from '../models/wallet.model';

export interface WalletRecord {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  balance: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWalletRepository {
  createForUser(
    userId: string,
    initialBalance?: number,
    session?: ClientSession
  ): Promise<WalletRecord>;
  findByUserId(userId: string, session?: ClientSession): Promise<WalletRecord | null>;
  credit(
    userId: string,
    amount: number,
    session?: ClientSession
  ): Promise<WalletRecord | null>;
  debitAtomic(
    userId: string,
    amount: number,
    session?: ClientSession
  ): Promise<WalletRecord | null>;
}

export class WalletRepository implements IWalletRepository {
  async createForUser(
    userId: string,
    initialBalance = 0,
    session?: ClientSession
  ): Promise<WalletRecord> {
    const docs = await WalletModel.create(
      [{ userId: new mongoose.Types.ObjectId(userId), balance: initialBalance }],
      session ? { session } : {}
    );
    const wallet = docs[0];
    return {
      _id: wallet._id,
      userId: wallet.userId,
      balance: wallet.balance,
      currency: wallet.currency,
      createdAt: wallet.createdAt,
      updatedAt: wallet.updatedAt,
    };
  }

  async findByUserId(
    userId: string,
    session?: ClientSession
  ): Promise<WalletRecord | null> {
    if (!mongoose.isValidObjectId(userId)) {
      return null;
    }
    const query = WalletModel.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    if (session) {
      query.session(session);
    }
    return query.lean<WalletRecord>().exec();
  }

  async credit(
    userId: string,
    amount: number,
    session?: ClientSession
  ): Promise<WalletRecord | null> {
    return WalletModel.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { $inc: { balance: amount } },
      { new: true, session }
    )
      .lean<WalletRecord>()
      .exec();
  }

  // [Step 10: Transactions & Atomic Ops] & [Step 11: Race Conditions]
  // Atomic conditional update: only deducts if balance >= amount.
  // Prevents double-spend race conditions without read-then-write bugs.
  async debitAtomic(
    userId: string,
    amount: number,
    session?: ClientSession
  ): Promise<WalletRecord | null> {
    return WalletModel.findOneAndUpdate(
      {
        userId: new mongoose.Types.ObjectId(userId),
        balance: { $gte: amount },
      },
      { $inc: { balance: -amount } },
      { new: true, session }
    )
      .lean<WalletRecord>()
      .exec();
  }
}
