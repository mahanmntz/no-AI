import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app';
import {
  clearTestDatabase,
  setupTestDatabase,
  teardownTestDatabase,
} from '../setup';

const app = createApp();

describe('Auth & RBAC (Integration)', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('registers a user, creates their wallet, and returns a JWT', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Dev',
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('alice@example.com');

    const walletRes = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${res.body.data.token}`);

    expect(walletRes.status).toBe(200);
    expect(walletRes.body.data.balance).toBe(0);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Dev',
      email: 'alice@example.com',
      password: 'password123',
    });

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Two',
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('enforces RBAC on admin-only GET /api/v1/bookings/all', async () => {
    const userRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Normal User',
      email: 'user@example.com',
      password: 'password123',
    });

    const adminRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    const forbidden = await request(app)
      .get('/api/v1/bookings/all')
      .set('Authorization', `Bearer ${userRes.body.data.token}`);
    expect(forbidden.status).toBe(403);

    const allowed = await request(app)
      .get('/api/v1/bookings/all')
      .set('Authorization', `Bearer ${adminRes.body.data.token}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.success).toBe(true);
  });
});
