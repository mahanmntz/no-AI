import mongoose, { Document, Schema } from 'mongoose';

export type IdempotencyStatus = 'in_progress' | 'completed';

export interface IIdempotencyKey extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  userId: string;
  method: string;
  path: string;
  status: IdempotencyStatus;
  statusCode?: number;
  responseBody?: unknown;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const idempotencyKeySchema = new Schema<IIdempotencyKey>(
  {
    key: {
      type: String,
      required: true,
      trim: true,
    },
    userId: {
      type: String,
      required: true,
    },
    method: {
      type: String,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    statusCode: {
      type: Number,
    },
    responseBody: {
      type: Schema.Types.Mixed,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// [Step 12: Idempotency] Compound unique index scoped per user so two users can use the same key safely
idempotencyKeySchema.index({ key: 1, userId: 1 }, { unique: true });

// [Step 04: Database Modeling] & [Step 12: Idempotency] TTL index to clean up expired keys automatically
idempotencyKeySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const IdempotencyKeyModel =
  (mongoose.models.IdempotencyKey as mongoose.Model<IIdempotencyKey>) ||
  mongoose.model<IIdempotencyKey>('IdempotencyKey', idempotencyKeySchema);
