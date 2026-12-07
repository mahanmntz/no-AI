import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createApp } from './app';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const MONGO_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/no_ai_booking_wallet?replicaSet=rs0';

// [Step 02: Node & Express Core] & [Step 05: MongoDB & Mongoose] Boot DB & HTTP server
async function start(): Promise<void> {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });

  const server = createApp().listen(PORT, () => {
    console.log(`Booking & Wallet API running on port ${PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
