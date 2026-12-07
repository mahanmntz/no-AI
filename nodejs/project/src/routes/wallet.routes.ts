import { Router } from 'express';
import { WalletController } from '../controllers/wallet.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { idempotencyMiddleware } from '../middlewares/idempotency.middleware';
import { validate } from '../middlewares/validate.middleware';
import { WalletRepository } from '../repositories/wallet.repository';
import { WalletService } from '../services/wallet.service';
import { asyncHandler } from '../utils/asyncHandler';
import { depositSchema } from '../validators/wallet.validator';

const walletRouter = Router();

const walletService = new WalletService(new WalletRepository());
const walletController = new WalletController(walletService);

walletRouter.use(requireAuth);
walletRouter.get('/me', asyncHandler(walletController.getMyWallet));
walletRouter.post(
  '/deposit',
  idempotencyMiddleware,
  validate(depositSchema),
  asyncHandler(walletController.deposit)
);

export { walletRouter };
