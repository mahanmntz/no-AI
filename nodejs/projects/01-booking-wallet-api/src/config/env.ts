// [Step 02: Node & Express Core] Centralized typed environment configuration
import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  port: number;
  nodeEnv: 'development' | 'test' | 'production';
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
}

const getNodeEnv = (value?: string): EnvConfig['nodeEnv'] => {
  if (value === 'production' || value === 'test') {
    return value;
  }
  return 'development';
};

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: getNodeEnv(process.env.NODE_ENV),
  mongoUri:
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/no_ai_booking_wallet?replicaSet=rs0',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
};
