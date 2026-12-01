// v2: staff management (manager adds / resets / deactivates waiters).
import { describe, it, expect, afterAll } from 'vitest';
const supertest = require('supertest');
const { app, prisma, login } = require('./helpers');

const EMAIL = `staff-test-${Date.now()}@example.com`;

describe('Staff management', () => {
  let created;
  let tempPassword;

  afterAll(async () => {
    // Users referenced by history can't be deleted; this one has none.
    await prisma.user.deleteMany({ where: { email: EMAIL } });
  });

  it('waiter cannot list or create staff (server-enforced)', async () => {
    const agent = await login('waiter1');
    await agent.get('/api/users').expect(403);
    await agent.post('/api/users').send({ name: 'X Y', email: 'x@example.com' }).expect(403);
  });

  it('manager adds a waiter and gets a one-time temporary password', async () => {
    const agent = await login('manager');
    const res = await agent.post('/api/users').send({ name: 'Test Staff', email: EMAIL.toUpperCase() }).expect(201);
    created = res.body.user;
    tempPassword = res.body.temporary_password;
    expect(created.role).toBe('WAITER');
    expect(created.email).toBe(EMAIL); // stored lower-case
    expect(created.mustChangePassword).toBe(true);
    expect(tempPassword).toMatch(/^\w{4}-\w{4}-\w{4}$/);
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a duplicate email', async () => {
    const agent = await login('manager');
    await agent.post('/api/users').send({ name: 'Again', email: EMAIL }).expect(409);
  });

  it('new waiter signs in with the temp password and must change it', async () => {
    const agent = supertest.agent(app);
    const res = await agent.post('/api/auth/login').send({ email: EMAIL, password: tempPassword }).expect(200);
    expect(res.body.user.mustChangePassword).toBe(true);
    await agent.post('/api/auth/change-password')
      .send({ current_password: tempPassword, new_password: 'short' }).expect(400);
    await agent.post('/api/auth/change-password')
      .send({ current_password: tempPassword, new_password: 'a-much-better-pass' }).expect(200);
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.mustChangePassword).toBe(false);
  });

  it('deactivating blocks the existing session and new sign-ins', async () => {
    const waiter = supertest.agent(app);
    await waiter.post('/api/auth/login').send({ email: EMAIL, password: 'a-much-better-pass' }).expect(200);
    await waiter.get('/api/orders').expect(200);

    const manager = await login('manager');
    await manager.patch(`/api/users/${created.id}`).send({ is_active: false }).expect(200);

    await waiter.get('/api/orders').expect(401);
    const again = await supertest(app).post('/api/auth/login').send({ email: EMAIL, password: 'a-much-better-pass' });
    expect(again.status).toBe(403);
    expect(again.body.message).toMatch(/deactivated/i);

    const pick = await manager.get('/api/users/waiters').expect(200);
    expect(pick.body.waiters.some((w) => w.id === created.id)).toBe(false);
  });

  it('reactivating restores access; reset issues a new temp password', async () => {
    const manager = await login('manager');
    await manager.patch(`/api/users/${created.id}`).send({ is_active: true }).expect(200);
    const r = await manager.post(`/api/users/${created.id}/reset-password`).expect(200);
    const res = await supertest(app).post('/api/auth/login').send({ email: EMAIL, password: r.body.temporary_password }).expect(200);
    expect(res.body.user.mustChangePassword).toBe(true);
  });

  it('manager cannot deactivate managers or themselves', async () => {
    const manager = await login('manager');
    const me = await manager.get('/api/auth/me');
    await manager.patch(`/api/users/${me.body.user.id}`).send({ is_active: false }).expect(400);
  });
});
