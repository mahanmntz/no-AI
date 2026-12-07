import mongoose, { Document, Schema } from 'mongoose';

// [Step 01: JS & TS Essentials] Shared domain types
export type UserRole = 'user' | 'admin';
export type BookingStatus = 'confirmed' | 'cancelled';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface IWallet extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  balance: number;
  currency: string;
}

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resourceId: string;
  slotStart: Date;
  amount: number;
  status: BookingStatus;
}

export interface IIdempotencyKey extends Document {
  key: string;
  userId: string;
  status: 'in_progress' | 'completed';
  statusCode?: number;
  responseBody?: unknown;
  expiresAt: Date;
}

// [Step 04: Database Modeling] User schema (unique email, hidden passwordHash)
const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

// [Step 04: Database Modeling] 1-to-1 Wallet schema referencing User
const walletSchema = new Schema<IWallet>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balance: { type: Number, required: true, default: 0, min: 0 },
    currency: { type: String, default: 'USD' },
  },
  { timestamps: true }
);

// [Step 04: Database Modeling] Booking schema
const bookingSchema = new Schema<IBooking>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    resourceId: { type: String, required: true, trim: true },
    slotStart: { type: Date, required: true },
    amount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

// [Step 11: Race Conditions] Partial Unique Index: blocks double-booking, allows re-booking cancelled slots
bookingSchema.index(
  { resourceId: 1, slotStart: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);
bookingSchema.index({ userId: 1, createdAt: -1 });

// [Step 12: Idempotency] Scoped per user + TTL auto-cleanup
const idempotencySchema = new Schema<IIdempotencyKey>(
  {
    key: { type: String, required: true, trim: true },
    userId: { type: String, required: true },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    statusCode: { type: Number },
    responseBody: { type: Schema.Types.Mixed },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
idempotencySchema.index({ key: 1, userId: 1 }, { unique: true });
idempotencySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// [Step 05: MongoDB & Mongoose] Safe model exports (prevents OverwriteModelError in tests)
export const UserModel =
  (mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>('User', userSchema);
export const WalletModel =
  (mongoose.models.Wallet as mongoose.Model<IWallet>) || mongoose.model<IWallet>('Wallet', walletSchema);
export const BookingModel =
  (mongoose.models.Booking as mongoose.Model<IBooking>) || mongoose.model<IBooking>('Booking', bookingSchema);
export const IdempotencyKeyModel =
  (mongoose.models.IdempotencyKey as mongoose.Model<IIdempotencyKey>) ||
  mongoose.model<IIdempotencyKey>('IdempotencyKey', idempotencySchema);
