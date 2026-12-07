import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { BookingModel } from '../models';
import { clearTestDb, setupTestDb, teardownTestDb } from './setup';

const app = createApp();

async function registerAndFund(email: string, amount = 0, role?: 'user' | 'admin') {
  const reg = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Test User', email, password: 'password123', ...(role ? { role } : {}) });
  const token = reg.body.data.token as string;

  if (amount > 0) {
    await request(app)
      .post('/api/v1/wallets/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount });
  }
  return token;
}

// [Step 15: Unit & Integration Testing] Full end-to-end API, concurrency & idempotency tests
describe('Booking & Wallet API', () => {
  beforeAll(setupTestDb);
  beforeEach(clearTestDb);
  afterAll(teardownTestDb);

  it('registers user, creates wallet, and enforces RBAC on /bookings/all', async () => {
    const userToken = await registerAndFund('user@example.com');
    const adminToken = await registerAndFund('admin@example.com', 0, 'admin');

    const wallet = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(wallet.status).toBe(200);
    expect(wallet.body.data.balance).toBe(0);

    const forbidden = await request(app)
      .get('/api/v1/bookings/all')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    const allowed = await request(app)
      .get('/api/v1/bookings/all')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allowed.status).toBe(200);
  });

  it('deducts wallet on booking, refunds on cancel, and allows re-booking', async () => {
    const token = await registerAndFund('bob@example.com', 200);
    const slotStart = '2026-12-15T14:00:00.000Z';

    const book = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId: 'court-1', slotStart, amount: 75 });
    expect(book.status).toBe(201);

    const cancel = await request(app)
      .patch(`/api/v1/bookings/${book.body.data._id}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(cancel.status).toBe(200);
    expect(cancel.body.data.status).toBe('cancelled');

    const wallet = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(wallet.body.data.balance).toBe(200);

    // Partial Unique Index allows re-booking a cancelled slot
    const rebook = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId: 'court-1', slotStart, amount: 75 });
    expect(rebook.status).toBe(201);
  });

  it('prevents double-booking when two users race for the exact same slot', async () => {
    const [tokenA, tokenB] = await Promise.all([
      registerAndFund('a@example.com', 100),
      registerAndFund('b@example.com', 100),
    ]);
    const payload = { resourceId: 'room-1', slotStart: '2026-12-20T12:00:00.000Z', amount: 80 };

    const [resA, resB] = await Promise.all([
      request(app).post('/api/v1/bookings').set('Authorization', `Bearer ${tokenA}`).send(payload),
      request(app).post('/api/v1/bookings').set('Authorization', `Bearer ${tokenB}`).send(payload),
    ]);

    expect([resA.status, resB.status].sort()).toEqual([201, 409]);
    expect(await BookingModel.countDocuments({ status: 'confirmed' })).toBe(1);
  });

  it('prevents double-spend when one user fires concurrent bookings exceeding balance', async () => {
    const token = await registerAndFund('spend@example.com', 100);

    const [r1, r2] = await Promise.all([
      request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ resourceId: 'r1', slotStart: '2026-12-21T10:00:00.000Z', amount: 60 }),
      request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ resourceId: 'r2', slotStart: '2026-12-21T11:00:00.000Z', amount: 60 }),
    ]);

    expect([r1.status, r2.status].sort()).toEqual([201, 400]);

    const wallet = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(wallet.body.data.balance).toBe(40);
  });

  it('replays cached response on duplicate Idempotency-Key without double-charging', async () => {
    const token = await registerAndFund('idem@example.com', 200);
    const payload = { resourceId: 'desk-7', slotStart: '2026-12-22T09:00:00.000Z', amount: 50 };

    const first = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'req-001')
      .send(payload);

    const retry = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'req-001')
      .send(payload);

    expect(first.status).toBe(201);
    expect(retry.status).toBe(201);
    expect(retry.headers['idempotent-replayed']).toBe('true');
    expect(retry.body.data._id).toBe(first.body.data._id);

    const wallet = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(wallet.body.data.balance).toBe(150);
  });
});
