import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';

// [Step 02: Node & Express Core] Boot DB, start HTTP listener, and handle graceful shutdown
async function startServer(): Promise<void> {
  await connectDatabase(env.mongoUri);

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Booking & Wallet API running on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
