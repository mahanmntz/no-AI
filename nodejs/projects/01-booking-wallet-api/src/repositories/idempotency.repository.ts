import {
  IdempotencyKeyModel,
  IIdempotencyKey,
} from '../models/idempotencyKey.model';

export interface IdempotencyRecord {
  key: string;
  userId: string;
  method: string;
  path: string;
  status: 'in_progress' | 'completed';
  statusCode?: number;
  responseBody?: unknown;
  expiresAt: Date;
}

// [Step 12: Idempotency] Persistence layer for Idempotency-Key records
export class IdempotencyRepository {
  async findByKeyAndUser(
    key: string,
    userId: string
  ): Promise<IdempotencyRecord | null> {
    return IdempotencyKeyModel.findOne({ key, userId })
      .lean<IdempotencyRecord>()
      .exec();
  }

  async createInProgress(input: {
    key: string;
    userId: string;
    method: string;
    path: string;
    ttlSeconds?: number;
  }): Promise<IIdempotencyKey> {
    const ttlMs = (input.ttlSeconds ?? 86400) * 1000;
    return IdempotencyKeyModel.create({
      key: input.key,
      userId: input.userId,
      method: input.method,
      path: input.path,
      status: 'in_progress',
      expiresAt: new Date(Date.now() + ttlMs),
    });
  }

  async markCompleted(
    key: string,
    userId: string,
    statusCode: number,
    responseBody: unknown
  ): Promise<void> {
    await IdempotencyKeyModel.updateOne(
      { key, userId },
      {
        $set: {
          status: 'completed',
          statusCode,
          responseBody,
        },
      }
    ).exec();
  }

  async deleteByKeyAndUser(key: string, userId: string): Promise<void> {
    await IdempotencyKeyModel.deleteOne({ key, userId }).exec();
  }
}
