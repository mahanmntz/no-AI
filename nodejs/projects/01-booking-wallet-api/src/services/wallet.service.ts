import { IWalletRepository, WalletRecord } from '../repositories/wallet.repository';
import { AppError } from '../utils/appError';

// [Step 09: Relations & Business Logic] Wallet domain rules (no Express imports)
export class WalletService {
  constructor(private readonly walletRepo: IWalletRepository) {}

  async getWallet(userId: string): Promise<WalletRecord> {
    const wallet = await this.walletRepo.findByUserId(userId);
    if (!wallet) {
      throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
    }
    return wallet;
  }

  async deposit(userId: string, amount: number): Promise<WalletRecord> {
    if (amount <= 0) {
      throw new AppError('Deposit amount must be greater than 0', 400, 'INVALID_AMOUNT');
    }

    const updated = await this.walletRepo.credit(userId, amount);
    if (!updated) {
      throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
    }
    return updated;
  }
}
