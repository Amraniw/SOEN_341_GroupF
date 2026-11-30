const express = require('express');
const bcrypt = require('bcrypt');
const { EMPLOYMENT_STATUSES } = require('../domain/employment');
const { shouldSendWelcome, welcomeNotification } = require('../domain/notifications');
const { verifyToken, createAttemptLimiter } = require('../services/totp');

const PENDING_TWO_FACTOR_MS = 5 * 60 * 1000;

const BCRYPT_SALT_ROUNDS = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function validateEmail(email) {
  return email.length <= 254 && EMAIL_PATTERN.test(email);
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return 'Password is required.';
  }

  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password must be 72 bytes or fewer.';
  }

  return null;
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    employmentStatus: user.employment_status ?? null,
    createdAt: user.created_at,
  };
}

function createAuthRouter(database) {
  const router = express.Router();
  const twoFactorLimiter = createAttemptLimiter();

  // Starts the signed-in session and sends the welcome notification. Used by
  // password-only login and by the second step of two-factor login.
  async function completeLogin(request, response, user) {
    request.session = { userId: user.id };

    // The welcome is a convenience: a failure here must never block sign-in.
    if (shouldSendWelcome(user)) {
      const welcome = welcomeNotification(user);
      try {
        await database.run(
          'INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)',
          user.id, welcome.type, welcome.title, welcome.message, welcome.link
        );
      } catch (error) {
        console.error('Could not create welcome notification:', error.message);
      }
    }

    return response.status(200).json({
      message: 'Login successful.',
      user: toPublicUser(user),
    });
  }

  // The signed HttpOnly cookie and database, rather than browser display storage,
  // determine identity in every presentation context.
  router.get('/session', async (request, response) => {
    response.set('Cache-Control', 'no-store');
    const userId = request.session?.userId;
    if (!Number.isInteger(userId)) return response.json({ user: null });
    const user = await database.get(
      'SELECT id, name, email, created_at, role, employment_status FROM users WHERE id = ?', userId
    );
    if (!user) request.session = null;
    return response.json({ user: user ? toPublicUser(user) : null });
  });

  router.post('/logout', (request, response) => {
    request.session = null;
    response.set('Cache-Control', 'no-store');
    response.json({ message: 'Signed out successfully.' });
  });

  router.post('/register', async (request, response, next) => {
    try {
      const body = request.body || {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = normalizeEmail(body.email);
      const { password } = body;
      const role = body.role === undefined ? 'job_seeker' : body.role;

      if (role !== 'job_seeker' && role !== 'recruiter') {
        return response.status(400).json({ error: 'Choose a valid account role.' });
      }

      // Employment status only applies to job seekers; it defaults to unemployed.
      let employmentStatus = null;
      if (role === 'job_seeker') {
        employmentStatus = body.employmentStatus === undefined ? 'unemployed' : body.employmentStatus;
        if (!EMPLOYMENT_STATUSES.includes(employmentStatus)) {
          return response.status(400).json({ error: 'Choose a valid employment status.' });
        }
      }

      if (!name) {
        return response.status(400).json({ error: 'Name is required.' });
      }

      if (name.length > 100) {
        return response.status(400).json({ error: 'Name must be 100 characters or fewer.' });
      }

      if (!email) {
        return response.status(400).json({ error: 'Email is required.' });
      }

      if (!validateEmail(email)) {
        return response.status(400).json({ error: 'Please provide a valid email address.' });
      }

      const passwordError = validatePassword(password);
      if (passwordError) {
        return response.status(400).json({ error: passwordError });
      }

      const existingUser = await database.get(
        'SELECT id FROM users WHERE email = ?',
        email
      );

      if (existingUser) {
        return response.status(409).json({ error: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

      let result;
      try {
        result = await database.run(
          'INSERT INTO users (name, email, password_hash, role, employment_status) VALUES (?, ?, ?, ?, ?)',
          name,
          email,
          passwordHash,
          role,
          employmentStatus
        );
      } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT') {
          return response.status(409).json({ error: 'An account with this email already exists.' });
        }
        throw error;
      }

      const newUser = await database.get(
        'SELECT id, name, email, created_at, role, employment_status FROM users WHERE id = ?',
        result.lastID
      );

      return response.status(201).json({
        message: 'Registration successful.',
        user: toPublicUser(newUser),
      });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/login', async (request, response, next) => {
    try {
      const body = request.body || {};
      const email = normalizeEmail(body.email);
      const { password } = body;

      if (!email) {
        return response.status(400).json({ error: 'Email is required.' });
      }

      if (!validateEmail(email)) {
        return response.status(400).json({ error: 'Please provide a valid email address.' });
      }

      if (typeof password !== 'string' || password.length === 0) {
        return response.status(400).json({ error: 'Password is required.' });
      }

      const user = await database.get(
        'SELECT id, name, email, password_hash, created_at, role, employment_status, totp_enabled FROM users WHERE email = ?',
        email
      );

      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return response.status(401).json({ error: 'Invalid email or password.' });
      }

      // Password is correct. With 2FA on, no signed-in session exists yet: the
      // cookie only records that this user passed step one (valid for 5 minutes).
      if (user.totp_enabled) {
        request.session = { pendingTwoFactorUserId: user.id, pendingTwoFactorAt: Date.now() };
        return response.status(200).json({
          twoFactorRequired: true,
          message: 'Enter the 6-digit code from your authenticator app.',
        });
      }

      return await completeLogin(request, response, user);
    } catch (error) {
      return next(error);
    }
  });

  router.post('/login/2fa', async (request, response, next) => {
    try {
      const pendingId = request.session?.pendingTwoFactorUserId;
      const pendingAt = request.session?.pendingTwoFactorAt;
      if (!Number.isInteger(pendingId) || !Number.isFinite(pendingAt)) {
        return response.status(401).json({ error: 'Sign in with your email and password first.' });
      }
      if (Date.now() - pendingAt > PENDING_TWO_FACTOR_MS) {
        request.session = null;
        return response.status(401).json({ error: 'Your sign-in expired. Enter your email and password again.' });
      }

      const key = `login:${pendingId}`;
      if (twoFactorLimiter.isLimited(key)) {
        request.session = null;
        return response.status(429).json({ error: 'Too many incorrect codes. Try again in 15 minutes.' });
      }

      const user = await database.get(
        'SELECT id, name, email, created_at, role, employment_status, totp_secret, totp_enabled FROM users WHERE id = ?',
        pendingId
      );
      if (!user || !user.totp_enabled) {
        request.session = null;
        return response.status(401).json({ error: 'Sign in with your email and password first.' });
      }

      if (!verifyToken(user.totp_secret, request.body?.code)) {
        twoFactorLimiter.fail(key);
        return response.status(401).json({ error: 'That code is not correct. Check your app and try again.' });
      }

      twoFactorLimiter.clear(key);
      return await completeLogin(request, response, user);
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createAuthRouter };
