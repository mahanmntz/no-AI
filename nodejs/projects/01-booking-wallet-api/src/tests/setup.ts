import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { BookingModel } from '../models/booking.model';
import { IdempotencyKeyModel } from '../models/idempotencyKey.model';
import { UserModel } from '../models/user.model';
import { WalletModel } from '../models/wallet.model';

let replSet: MongoMemoryReplSet | null = null;

// [Step 15: Unit & Integration Testing] In-memory MongoDB Replica Set for real transaction tests
export async function setupTestDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });

  await mongoose.connect(replSet.getUri());

  // Ensure all unique & partial unique indexes are built before tests run
  await Promise.all([
    UserModel.syncIndexes(),
    WalletModel.syncIndexes(),
    BookingModel.syncIndexes(),
    IdempotencyKeyModel.syncIndexes(),
  ]);
}

export async function clearTestDatabase(): Promise<void> {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

export async function teardownTestDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
}
