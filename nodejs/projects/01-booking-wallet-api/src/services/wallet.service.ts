import mongoose from 'mongoose';
import { AppError } from '../middleware';
import { WalletModel } from '../models';

// [Step 09: Relations & Business Logic] Pure wallet business rules
export async function getWalletByUserId(userId: string) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
  }

  const wallet = await WalletModel.findOne({ userId }).lean();
  if (!wallet) {
    throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
  }
  return wallet;
}

export async function depositToWallet(userId: string, amount: number) {
  if (amount <= 0) {
    throw new AppError('Deposit amount must be greater than 0', 400, 'INVALID_AMOUNT');
  }

  const updated = await WalletModel.findOneAndUpdate(
    { userId },
    { $inc: { balance: amount } },
    { new: true }
  ).lean();

  if (!updated) {
    throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
  }
  return updated;
}
