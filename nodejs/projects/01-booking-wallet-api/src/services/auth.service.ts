import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose, { ClientSession } from 'mongoose';
import { AppError, JWT_SECRET } from '../middleware';
import { UserModel, UserRole, WalletModel } from '../models';

// [Step 10: Transactions & Atomic Ops] Reusable MongoDB transaction helper
export async function runInTransaction<T>(
  work: (session: ClientSession) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

// [Step 06: Auth & RBAC] Register user + create empty wallet atomically
export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}) {
  const existing = await UserModel.findOne({ email: input.email.toLowerCase() }).lean();
  if (existing) {
    throw new AppError('Email is already registered', 409, 'EMAIL_TAKEN');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await runInTransaction(async (session) => {
    const [created] = await UserModel.create(
      [{ name: input.name, email: input.email.toLowerCase(), passwordHash, role: input.role ?? 'user' }],
      { session }
    );
    await WalletModel.create([{ userId: created._id, balance: 0 }], { session });
    return created;
  });

  const token = jwt.sign(
    { userId: user._id.toString(), email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '1d' }
  );

  return {
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
  };
}

// [Step 06: Auth & RBAC] Login with bcrypt comparison + hidden passwordHash selection
export async function loginUser(input: { email: string; password: string }) {
  const user = await UserModel.findOne({ email: input.email.toLowerCase() })
    .select('+passwordHash')
    .lean();

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const token = jwt.sign(
    { userId: user._id.toString(), email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '1d' }
  );

  return {
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
  };
}
