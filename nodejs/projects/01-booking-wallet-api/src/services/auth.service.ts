import mongoose, { ClientSession } from 'mongoose';
import { IUserRepository, UserRecord } from '../repositories/user.repository';
import { IWalletRepository } from '../repositories/wallet.repository';
import { UserRole } from '../types/api';
import { AppError } from '../utils/appError';
import { signAccessToken } from '../utils/jwt';
import { comparePassword, hashPassword } from '../utils/password';

export type TransactionRunner = <T>(
  work: (session?: ClientSession) => Promise<T>
) => Promise<T>;

// [Step 10: Transactions & Atomic Ops] Reusable MongoDB ClientSession transaction runner
export const defaultTransactionRunner: TransactionRunner = async <T>(
  work: (session?: ClientSession) => Promise<T>
): Promise<T> => {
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
};

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
}

export class AuthService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly walletRepo: IWalletRepository,
    private readonly runInTransaction: TransactionRunner = defaultTransactionRunner
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) {
      throw new AppError('Email is already registered', 409, 'EMAIL_TAKEN');
    }

    const passwordHash = await hashPassword(input.password);

    const user = await this.runInTransaction(async (session) => {
      const createdUser = await this.userRepo.create(
        {
          name: input.name,
          email: input.email.toLowerCase(),
          passwordHash,
          role: input.role ?? 'user',
        },
        session
      );

      await this.walletRepo.createForUser(createdUser._id.toString(), 0, session);
      return createdUser;
    });

    return this.buildAuthResult(user);
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.userRepo.findByEmail(input.email, true);
    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await comparePassword(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    return this.buildAuthResult(user);
  }

  private buildAuthResult(user: UserRecord): AuthResult {
    const id = user._id.toString();
    const token = signAccessToken({
      userId: id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
