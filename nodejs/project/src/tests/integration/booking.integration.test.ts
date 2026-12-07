import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app';
import {
  clearTestDatabase,
  setupTestDatabase,
  teardownTestDatabase,
} from '../setup';

const app = createApp();

async function registerAndFund(email: string, depositAmount: number): Promise<string> {
  const reg = await request(app).post('/api/v1/auth/register').send({
    name: 'Test User',
    email,
    password: 'password123',
  });
  const token = reg.body.data.token as string;

  if (depositAmount > 0) {
    await request(app)
      .post('/api/v1/wallets/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: depositAmount });
  }

  return token;
}

describe('Booking & Wallet Flow (Integration)', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('deducts wallet balance on booking, refunds on cancel, and allows re-booking', async () => {
    const token = await registerAndFund('bob@example.com', 200);
    const slotStart = '2026-12-15T14:00:00.000Z';

    const bookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId: 'court-1', slotStart, amount: 75 });

    expect(bookingRes.status).toBe(201);
    const bookingId = bookingRes.body.data._id as string;

    const walletAfterBook = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(walletAfterBook.body.data.balance).toBe(125);

    const cancelRes = await request(app)
      .patch(`/api/v1/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.status).toBe('cancelled');

    const walletAfterCancel = await request(app)
      .get('/api/v1/wallets/me')
      .set('Authorization', `Bearer ${token}`);
    expect(walletAfterCancel.body.data.balance).toBe(200);

    // Partial Unique Index allows re-booking a cancelled slot
    const rebookRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ resourceId: 'court-1', slotStart, amount: 75 });
    expect(rebookRes.status).toBe(201);
  });

  it('supports pagination and filtering on GET /api/v1/bookings', async () => {
    const token = await registerAndFund('carol@example.com', 500);

    await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceId: 'room-a',
        slotStart: '2026-12-16T09:00:00.000Z',
        amount: 50,
      });

    await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resourceId: 'room-b',
        slotStart: '2026-12-16T10:00:00.000Z',
        amount: 50,
      });

    const pageRes = await request(app)
      .get('/api/v1/bookings?page=1&limit=1&resourceId=room-a')
      .set('Authorization', `Bearer ${token}`);

    expect(pageRes.status).toBe(200);
    expect(pageRes.body.data).toHaveLength(1);
    expect(pageRes.body.data[0].resourceId).toBe('room-a');
    expect(pageRes.body.meta).toMatchObject({
      page: 1,
      limit: 1,
      total: 1,
      totalPages: 1,
    });
  });
});
