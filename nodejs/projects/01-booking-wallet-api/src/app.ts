import express, { Express } from 'express';
import { errorHandler, notFoundHandler } from './middleware';
import { authRouter } from './routes/auth.routes';
import { bookingRouter } from './routes/booking.routes';
import { walletRouter } from './routes/wallet.routes';

// [Step 02: Node & Express Core] Keep app creation separate from server.listen() for easy testing
export function createApp(): Express {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // [Step 03: REST API Design] Versioned REST routes under /api/v1
  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({ success: true, data: { status: 'ok' } });
  });
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/wallets', walletRouter);
  app.use('/api/v1/bookings', bookingRouter);

  // [Step 07: Validation & Error Handling] Always register 404 & error handler LAST
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
