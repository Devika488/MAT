import request from 'supertest';
import app from '../app.js';

const inDays = (days: number) => new Date(Date.now() + days * 86400000).toISOString().split('T')[0];

const createBooking = () =>
  request(app).post('/api/bookings').send({
    traveller_name: 'Private Person',
    email: 'private@example.com',
    retreat_id: 1,
    check_in: inDays(10),
    check_out: inDays(15),
  });

const login = (password: unknown) => request(app).post('/api/auth/login').send({ password });

describe('Admin access', () => {
  it('rejects wrong and missing passwords', async () => {
    expect((await login('wrong')).status).toBe(401);
    expect((await login(undefined)).status).toBe(401);
  });

  it('refuses login when the password is not configured', async () => {
    const saved = process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_PASSWORD;
    expect((await login('')).status).toBe(503);
    process.env.ADMIN_PASSWORD = saved;
  });

  it('hides personal details from visitors', async () => {
    await createBooking();
    const res = await request(app).get('/api/bookings');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(JSON.stringify(res.body)).not.toMatch(/Private Person|private@example/);
  });

  it('shows personal details to an admin', async () => {
    await createBooking();
    const { token } = (await login('test-password')).body;
    const res = await request(app).get('/api/bookings').set('Authorization', `Bearer ${token}`);
    expect(res.body.data[0].email).toBe('private@example.com');
  });

  it('does not let visitors cancel bookings', async () => {
    const { id } = (await createBooking()).body;
    expect((await request(app).delete(`/api/bookings/${id}`)).status).toBe(401);
    const forged = await request(app).delete(`/api/bookings/${id}`).set('Authorization', 'Bearer forged');
    expect(forged.status).toBe(401);
    expect((await request(app).get('/api/bookings')).body.data[0].status).toBe('confirmed');
  });

  it('survives invalid paging values', async () => {
    const res = await request(app).get('/api/bookings?page=abc&limit=99999');
    expect(res.status).toBe(200);
    expect(res.body.limit).toBe(50);
  });
});
