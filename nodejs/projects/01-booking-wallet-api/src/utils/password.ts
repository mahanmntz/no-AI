import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

// [Step 06: Auth & RBAC] One-way bcrypt password hashing & constant-time comparison
export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function comparePassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}
