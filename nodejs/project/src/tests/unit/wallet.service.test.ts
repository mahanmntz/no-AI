import mongoose from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { IWalletRepository, WalletRecord } from '../../repositories/wallet.repository';
import { WalletService } from '../../services/wallet.service';
import { AppError } from '../../utils/appError';

function createMockWalletRepo(overrides: Partial<IWalletRepository> = {}): IWalletRepository {
  return {
    createForUser: vi.fn(),
    findByUserId: vi.fn(),
    credit: vi.fn(),
    debitAtomic: vi.fn(),
    ...overrides,
  };
}

describe('WalletService (Unit)', () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const sampleWallet: WalletRecord = {
    _id: new mongoose.Types.ObjectId(),
    userId: new mongoose.Types.ObjectId(userId),
    balance: 100,
    currency: 'USD',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('returns the user wallet when found', async () => {
    const repo = createMockWalletRepo({
      findByUserId: vi.fn().mockResolvedValue(sampleWallet),
    });
    const service = new WalletService(repo);

    const wallet = await service.getWallet(userId);
    expect(wallet.balance).toBe(100);
    expect(repo.findByUserId).toHaveBeenCalledWith(userId);
  });

  it('throws 404 AppError when wallet does not exist', async () => {
    const repo = createMockWalletRepo({
      findByUserId: vi.fn().mockResolvedValue(null),
    });
    const service = new WalletService(repo);

    await expect(service.getWallet(userId)).rejects.toThrow(AppError);
    await expect(service.getWallet(userId)).rejects.toMatchObject({
      statusCode: 404,
      code: 'WALLET_NOT_FOUND',
    });
  });

  it('rejects non-positive deposit amounts', async () => {
    const repo = createMockWalletRepo();
    const service = new WalletService(repo);

    await expect(service.deposit(userId, 0)).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_AMOUNT',
    });
    expect(repo.credit).not.toHaveBeenCalled();
  });

  it('credits the wallet on valid deposit', async () => {
    const repo = createMockWalletRepo({
      credit: vi.fn().mockResolvedValue({ ...sampleWallet, balance: 250 }),
    });
    const service = new WalletService(repo);

    const updated = await service.deposit(userId, 150);
    expect(updated.balance).toBe(250);
    expect(repo.credit).toHaveBeenCalledWith(userId, 150);
  });
});
