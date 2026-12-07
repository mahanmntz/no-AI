import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app';
import { BookingModel } from '../../models/booking.model';
import {
  clearTestDatabase,
  setupTestDatabase,
  teardownTestDatabase,
} from '../setup';

const app = createApp();

async function registerAndFund(email: string, depositAmount: number): Promise<string> {
  const reg = await request(app).post('/api/v1/auth/register').send({
    name: 'Race Tester',
    email,
    password: 'password123',
  });
  const token = reg.body.data.token as string;

  await request(app)
    .post('/api/v1/wallets/deposit')
    .set('Authorization', `Bearer ${token}`)
    .send({ amount: depositAmount });

  return token;
}

describe('Concurrency & Idempotency (Integration)', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('prevents double-booking when two users race for the exact same slot', async () => {
    const [tokenA, tokenB] = await Promise.all([
      registerAndFund('racer-a@example.com', 100),
      registerAndFund('racer-b@example.com', 100),
    ]);

    const payload = {
      resourceId: 'studio-1',
      slotStart: '2026-12-20T12:00:00.000Z',
      amount: 80,
    };

    const [resA, resB] = await Promise.all([
      request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send(payload),
      request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${tokenB}`)
        .send(payload),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 409]);

    const confirmedCount = await BookingModel.countDocuments({ status: 'confirmed' });
    expect(confirmedCount).toBe(1);

    // Winner paid 80 (balance 20), loser was rolled back (balance 100)
    const [walletA, walletB] = await Promise.all([
      request(app).get('/api/v1/wallets/me').set('Authorization', `Bearer ${tokenA}`),
      request(app).get('/api/v1/wallets/me').set('Authorization', `Bearer ${tokenB}`),
    ]);

    const balances = [walletA.body.data.balance, walletB.body.data.balance].sort(
      (a, b) => a - b
    );
    expect(balances).toEqual([20, 100]);
  });

  it('prevents double-spend when one user fires concurrent bookings exceeding balance', async () => {
    const token = await registerAndFund('spender@example.com', 100);

    const results = await Promise.all([
      request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          resourceId: 'room-1',
          slotStart: '2026-12-21T10:00:00.000Z',
          amount: 60,
        }),
      request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          resourceId: 'room-2',
          slotStart: '2026-12-21T11:00:00.000Z',
          amount: 60,
        }),
    ]);

    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 400]);

    const walletRes = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(walletRes.body.data.balance).toBe(40);
  });

  it('replays the original response when retrying with the same Idempotency-Key', async () => {
    const token = await registerAndFund('idem@example.com', 200);
    const idempotencyKey = 'book-req-001';
    const payload = {
      resourceId: 'desk-7',
      slotStart: '2026-12-22T09:00:00.000Z',
      amount: 50,
    };

    const first = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', idempotencyKey)
      .send(payload);

    expect(first.status).toBe(201);

    const retry = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', idempotencyKey)
      .send(payload);

    expect(retry.status).toBe(201);
    expect(retry.headers['idempotent-replayed']).toBe('true');
    expect(retry.body.data._id).toBe(first.body.data._id);

    const walletRes = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(walletRes.body.data.balance).toBe(150);

    const count = await BookingModel.countDocuments({});
    expect(count).toBe(1);
  });
});
