import { Router } from 'express';
import { authRouter } from './auth.routes';
import { bookingRouter } from './booking.routes';
import { walletRouter } from './wallet.routes';

// [Step 03: REST API Design] & [Step 14: Layered Architecture] Root /api/v1 router
const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok' } });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/wallets', walletRouter);
apiRouter.use('/bookings', bookingRouter);

export { apiRouter };
