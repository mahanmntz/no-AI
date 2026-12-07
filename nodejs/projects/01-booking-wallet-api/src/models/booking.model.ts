import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resourceId: string;
  slotStart: Date;
  amount: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resourceId: {
      type: String,
      required: true,
      trim: true,
    },
    slotStart: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

// [Step 04: Database Modeling] & [Step 11: Race Conditions]
// Partial Unique Index: prevents double-booking the same resource & slot
// while still allowing cancelled slots to be booked again.
bookingSchema.index(
  { resourceId: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'confirmed' },
  }
);

// Compound index for fast paginated listing of a user's bookings
bookingSchema.index({ userId: 1, createdAt: -1 });

export const BookingModel =
  (mongoose.models.Booking as mongoose.Model<IBooking>) ||
  mongoose.model<IBooking>('Booking', bookingSchema);
