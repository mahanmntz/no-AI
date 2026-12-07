import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { BookingModel, IdempotencyKeyModel, UserModel, WalletModel } from '../models';

let replSet: MongoMemoryReplSet | null = null;

// [Step 15: Unit & Integration Testing] In-memory MongoDB Replica Set for real transactions
export async function setupTestDb(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  await mongoose.connect(replSet.getUri());

  // Build unique & partial unique indexes before running concurrency tests
  await Promise.all([
    UserModel.syncIndexes(),
    WalletModel.syncIndexes(),
    BookingModel.syncIndexes(),
    IdempotencyKeyModel.syncIndexes(),
  ]);
}

export async function clearTestDb(): Promise<void> {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((c) => c.deleteMany({}))
  );
}

export async function teardownTestDb(): Promise<void> {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
}
