const express = require('express');
const bcrypt = require('bcrypt');
const { createAuthenticateUser } = require('../middleware/authenticateUser');
const { requireSameOrigin } = require('../middleware/requireSameOrigin');
const { generateSecret, otpauthUri, verifyToken, createAttemptLimiter } = require('../services/totp');

const TOO_MANY = 'Too many incorrect codes. Try again in 15 minutes.';

// Mounted at /api/2fa. Everything here requires a fully signed-in user.
function createTwoFactorRouter(database) {
  const router = express.Router();
  const limiter = createAttemptLimiter();
  router.use(createAuthenticateUser(database), requireSameOrigin);

  const getUser = (id) =>
    database.get('SELECT id, email, password_hash, totp_secret, totp_enabled FROM users WHERE id = ?', id);

  router.get('/status', async (request, response, next) => {
    try {
      const user = await getUser(request.authenticatedUser.id);
      response.set('Cache-Control', 'no-store');
      return response.json({ enabled: Boolean(user.totp_enabled) });
    } catch (error) {
      return next(error);
    }
  });

  // Step 1: create a pending secret. Login is NOT affected until /enable succeeds.
  router.post('/setup', async (request, response, next) => {
    try {
      const user = await getUser(request.authenticatedUser.id);
      if (user.totp_enabled) {
        return response.status(409).json({ error: 'Two-factor authentication is already on.' });
      }
      const secret = generateSecret();
      await database.run('UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?', secret, user.id);
      response.set('Cache-Control', 'no-store');
      return response.json({ secret, otpauthUri: otpauthUri(user.email, secret) });
    } catch (error) {
      return next(error);
    }
  });

  // Step 2: the user proves their app works by entering a code, then 2FA turns on.
  router.post('/enable', async (request, response, next) => {
    try {
      const user = await getUser(request.authenticatedUser.id);
      const key = `enable:${user.id}`;
      if (limiter.isLimited(key)) return response.status(429).json({ error: TOO_MANY });
      if (user.totp_enabled) {
        return response.status(409).json({ error: 'Two-factor authentication is already on.' });
      }
      if (!user.totp_secret) {
        return response.status(400).json({ error: 'Start the setup first.' });
      }
      if (!verifyToken(user.totp_secret, request.body?.code)) {
        limiter.fail(key);
        return response.status(400).json({ error: 'That code is not correct. Check your app and try again.' });
      }
      limiter.clear(key);
      await database.run('UPDATE users SET totp_enabled = 1 WHERE id = ?', user.id);
      return response.json({ enabled: true });
    } catch (error) {
      return next(error);
    }
  });

  // Turning 2FA off needs the password and a current code.
  router.post('/disable', async (request, response, next) => {
    try {
      const user = await getUser(request.authenticatedUser.id);
      const key = `disable:${user.id}`;
      if (limiter.isLimited(key)) return response.status(429).json({ error: TOO_MANY });
      if (!user.totp_enabled) {
        return response.status(409).json({ error: 'Two-factor authentication is already off.' });
      }
      const { password, code } = request.body || {};
      const passwordOk = typeof password === 'string' && password.length > 0
        && await bcrypt.compare(password, user.password_hash);
      if (!passwordOk || !verifyToken(user.totp_secret, code)) {
        limiter.fail(key);
        return response.status(400).json({ error: 'Your password or code is not correct.' });
      }
      limiter.clear(key);
      await database.run('UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?', user.id);
      return response.json({ enabled: false });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createTwoFactorRouter };
