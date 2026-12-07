import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, idempotencyMiddleware, requireAuth, validate } from '../middleware';
import { depositToWallet, getWalletByUserId } from '../services/wallet.service';

const depositSchema = z.object({
  body: z.object({
    amount: z.number().positive().max(1_000_000),
  }),
});

// [Step 14: Layered Architecture] Wallet endpoints (protected by JWT + Idempotency)
export const walletRouter = Router();
walletRouter.use(requireAuth);

walletRouter.get(
  '/me',
  asyncHandler(async (req, res) => {
    const data = await getWalletByUserId(req.user!.userId);
    res.status(200).json({ success: true, data });
  })
);

walletRouter.post(
  '/deposit',
  idempotencyMiddleware,
  validate(depositSchema),
  asyncHandler(async (req, res) => {
    const data = await depositToWallet(req.user!.userId, req.body.amount);
    res.status(200).json({ success: true, data });
  })
);
