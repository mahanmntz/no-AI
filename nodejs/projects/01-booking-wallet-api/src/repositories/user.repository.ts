import mongoose, { ClientSession } from 'mongoose';
import { IUser, UserModel } from '../models/user.model';
import { UserRole } from '../types/api';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}

export interface UserRecord {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserRepository {
  findByEmail(email: string, includePassword?: boolean): Promise<UserRecord | null>;
  findById(userId: string): Promise<UserRecord | null>;
  create(input: CreateUserInput, session?: ClientSession): Promise<UserRecord>;
}

// [Step 05: MongoDB & Mongoose] & [Step 13: Clean Code & SOLID] Repository interface + lean queries
export class UserRepository implements IUserRepository {
  async findByEmail(email: string, includePassword = false): Promise<UserRecord | null> {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.lean<UserRecord>().exec();
  }

  async findById(userId: string): Promise<UserRecord | null> {
    if (!mongoose.isValidObjectId(userId)) {
      return null;
    }
    return UserModel.findById(userId).lean<UserRecord>().exec();
  }

  async create(input: CreateUserInput, session?: ClientSession): Promise<UserRecord> {
    const docs = await UserModel.create([input], session ? { session } : {});
    const created: IUser = docs[0];
    return {
      _id: created._id,
      name: created.name,
      email: created.email,
      role: created.role,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  }
}
