import { Request, Response } from 'express';
import { WalletService } from '../services/wallet.service';
import { sendSuccess } from '../utils/response';

// [Step 14: Layered Architecture] Thin HTTP controller for /api/v1/wallets
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  getMyWallet = async (req: Request, res: Response): Promise<void> => {
    const wallet = await this.walletService.getWallet(req.user!.userId);
    sendSuccess(res, wallet, 200);
  };

  deposit = async (req: Request, res: Response): Promise<void> => {
    const wallet = await this.walletService.deposit(
      req.user!.userId,
      req.body.amount
    );
    sendSuccess(res, wallet, 200);
  };
}
