import express, { Express } from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { apiRouter } from './routes';

// [Step 02: Node & Express Core] Separate app factory from server.listen() for testability
export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: '100kb' }));

  // [Step 03: REST API Design] Mount versioned API routes under /api/v1
  app.use('/api/v1', apiRouter);

  // [Step 07: Validation & Error Handling] Register 404 & global error handler LAST
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
