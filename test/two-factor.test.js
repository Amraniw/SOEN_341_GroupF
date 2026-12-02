const assert = require('node:assert/strict');
const { after, before, beforeEach, describe, test } = require('node:test');
const request = require('supertest');
const { createApp } = require('../src/app');
const { initializeDatabase } = require('../src/database/database');
const { generateToken, verifyToken } = require('../src/services/totp');

const user = { name: 'Taylor Student', email: 'taylor@example.com', password: 'DemoPass123' };

describe('Two-factor authentication (TOTP)', () => {
  let app;
  let database;

  before(async () => {
    database = await initializeDatabase(':memory:');
    app = createApp(database);
  });
  beforeEach(async () => {
    await database.run('DELETE FROM users');
    await request(app).post('/api/register').send(user).expect(201);
  });
  after(async () => {
    await database.close();
  });

  // Signed-in agent that has turned 2FA on; returns the agent and the secret.
  async function agentWithTwoFactor() {
    const agent = request.agent(app);
    await agent.post('/api/login').send({ email: user.email, password: user.password }).expect(200);
    const setup = await agent.post('/api/2fa/setup').send({}).expect(200);
    await agent.post('/api/2fa/enable').send({ code: generateToken(setup.body.secret) }).expect(200);
    return { agent, secret: setup.body.secret };
  }

  test('matches the RFC 6238 test vector', () => {
    // ASCII "12345678901234567890" at t = 59 s -> 94287082 (last 6 digits: 287082)
    assert.equal(generateToken('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 59000), '287082');
    assert.equal(verifyToken('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', '287082', 59000), true);
    assert.equal(verifyToken('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', '123456', 59000), false);
  });

  test('login without 2FA is unchanged', async () => {
    const response = await request(app).post('/api/login').send({ email: user.email, password: user.password });
    assert.equal(response.status, 200);
    assert.equal(response.body.message, 'Login successful.');
    assert.equal(response.body.twoFactorRequired, undefined);
  });

  test('2FA management requires a signed-in user', async () => {
    await request(app).post('/api/2fa/setup').send({}).expect(401);
    await request(app).get('/api/2fa/status').expect(401);
  });

  test('setup alone does not turn 2FA on', async () => {
    const agent = request.agent(app);
    await agent.post('/api/login').send({ email: user.email, password: user.password }).expect(200);
    const setup = await agent.post('/api/2fa/setup').send({}).expect(200);
    assert.match(setup.body.secret, /^[A-Z2-7]{32}$/);
    assert.match(setup.body.otpauthUri, /^otpauth:\/\/totp\/CareerConnect:/);
    assert.equal(new URL(setup.body.otpauthUri).searchParams.get('secret'), setup.body.secret);
    assert.equal(setup.headers['cache-control'], 'no-store');
    const reopened = await agent.post('/api/2fa/setup').send({}).expect(200);
    assert.equal(reopened.body.secret, setup.body.secret);
    assert.equal((await agent.get('/api/2fa/status')).body.enabled, false);
    // Logging in again still works with the password only.
    await request(app).post('/api/login').send({ email: user.email, password: user.password }).expect(200);
  });

  test('a wrong code does not enable 2FA', async () => {
    const agent = request.agent(app);
    await agent.post('/api/login').send({ email: user.email, password: user.password }).expect(200);
    await agent.post('/api/2fa/setup').send({}).expect(200);
    await agent.post('/api/2fa/enable').send({ code: '000000' }).expect(400);
    assert.equal((await agent.get('/api/2fa/status')).body.enabled, false);
  });

  test('with 2FA on, the password alone does not sign you in', async () => {
    await agentWithTwoFactor();
    const agent = request.agent(app);
    const login = await agent.post('/api/login').send({ email: user.email, password: user.password });
    assert.equal(login.status, 200);
    assert.equal(login.body.twoFactorRequired, true);
    assert.equal(login.body.user, undefined);
    assert.equal((await agent.get('/api/session')).body.user, null);
    await agent.get('/api/2fa/status').expect(401);
  });

  test('the correct code completes sign-in', async () => {
    const { secret } = await agentWithTwoFactor();
    const agent = request.agent(app);
    await agent.post('/api/login').send({ email: user.email, password: user.password }).expect(200);
    const second = await agent.post('/api/login/2fa').send({ code: generateToken(secret) });
    assert.equal(second.status, 200);
    assert.equal(second.body.user.email, user.email);
    assert.equal((await agent.get('/api/session')).body.user.email, user.email);
  });

  test('a wrong code is rejected and no session is created', async () => {
    await agentWithTwoFactor();
    const agent = request.agent(app);
    await agent.post('/api/login').send({ email: user.email, password: user.password }).expect(200);
    await agent.post('/api/login/2fa').send({ code: '000000' }).expect(401);
    assert.equal((await agent.get('/api/session')).body.user, null);
  });

  test('/login/2fa needs the password step first', async () => {
    await request(app).post('/api/login/2fa').send({ code: '123456' }).expect(401);
  });

  test('five wrong codes lock the attempt', async () => {
    const { secret } = await agentWithTwoFactor();
    const agent = request.agent(app);
    await agent.post('/api/login').send({ email: user.email, password: user.password }).expect(200);
    for (let i = 0; i < 5; i += 1) await agent.post('/api/login/2fa').send({ code: '000000' }).expect(401);
    await agent.post('/api/login/2fa').send({ code: generateToken(secret) }).expect(429);
  });

  test('turning 2FA off needs a current code and clears the enrollment', async () => {
    const { agent, secret } = await agentWithTwoFactor();
    await agent.post('/api/2fa/setup').send({}).expect(409);
    await agent.post('/api/2fa/disable').send({}).expect(400);
    const wrongCode = ['111111', '222222', '333333', '444444'].find((code) => !verifyToken(secret, code));
    await agent.post('/api/2fa/disable').send({ code: wrongCode }).expect(400);
    assert.equal((await agent.get('/api/2fa/status')).body.enabled, true);
    await agent.post('/api/2fa/disable').send({ code: generateToken(secret) }).expect(200);
    assert.equal((await agent.get('/api/2fa/status')).body.enabled, false);
    const login = await request(app).post('/api/login').send({ email: user.email, password: user.password });
    assert.equal(login.body.twoFactorRequired, undefined);
    const setup = await agent.post('/api/2fa/setup').send({}).expect(200);
    assert.notEqual(setup.body.secret, secret);
  });
});
