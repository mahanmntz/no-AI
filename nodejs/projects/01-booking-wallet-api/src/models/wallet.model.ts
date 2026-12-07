import mongoose, { Document, Schema } from 'mongoose';

export interface IWallet extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  balance: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

// [Step 04: Database Modeling] 1-to-1 Wallet schema referencing User with non-negative balance
const walletSchema = new Schema<IWallet>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    balance: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
      uppercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export const WalletModel =
  (mongoose.models.Wallet as mongoose.Model<IWallet>) ||
  mongoose.model<IWallet>('Wallet', walletSchema);
