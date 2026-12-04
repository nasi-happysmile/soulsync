import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { env } from '../config/env.js';
import { ensureDemoUserSeeded } from '../db/seed.js';
import {
  clearAuthCookie,
  extractToken,
  setAuthCookie,
  signAuthToken,
  verifyAuthToken,
} from '../middleware/auth.js';
import {
  createUserAccount,
  findUserAuthByEmail,
  getSoulSyncStateForUser,
  savePasswordResetToken,
  updatePasswordFromReset,
} from '../repositories/soulSyncRepository.js';

export const authRouter = Router();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

authRouter.get('/session', async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      res.json({ isAuthenticated: false });
      return;
    }

    const payload = verifyAuthToken(token);
    if (!payload) {
      clearAuthCookie(res);
      res.json({ isAuthenticated: false });
      return;
    }

    const state = await getSoulSyncStateForUser(payload.sub);
    if (!state) {
      clearAuthCookie(res);
      res.json({ isAuthenticated: false });
      return;
    }

    res.json(state);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body as {
      fullName?: string;
      email?: string;
      password?: string;
    };

    if (!fullName || !fullName.trim()) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await findUserAuthByEmail(normalizedEmail);
    if (existing) {
      res.status(409).json({
        error: 'An account with this email already exists. Please log in instead.',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const state = await createUserAccount({
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      hasCompletedOnboarding: false,
    });

    const token = signAuthToken({ sub: state.user.id, email: state.user.email });
    setAuthCookie(res, token);
    res.status(201).json(state);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email || !isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please provide a valid email and password.' });
      return;
    }

    const userRow = await findUserAuthByEmail(email.trim().toLowerCase());
    if (!userRow) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const state = await getSoulSyncStateForUser(userRow.id);
    if (!state) {
      res.status(404).json({ error: 'Account data not found.' });
      return;
    }

    const token = signAuthToken({ sub: state.user.id, email: state.user.email });
    setAuthCookie(res, token);
    res.json(state);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/demo', async (_req, res, next) => {
  try {
    const state = await ensureDemoUserSeeded();
    const token = signAuthToken({ sub: state.user.id, email: state.user.email });
    setAuthCookie(res, token);
    res.json(state);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ isAuthenticated: false });
});

authRouter.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body as { email?: string };
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRow = await findUserAuthByEmail(normalizedEmail);

    let devResetToken: string | undefined;
    if (userRow) {
      const rawToken = crypto.randomBytes(16).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await savePasswordResetToken(userRow.id, tokenHash, expiresAt);

      if (!env.isProduction) {
        devResetToken = rawToken;
      }
    }

    res.json({
      message:
        'If an account exists for that email, password reset instructions have been prepared.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/reset-password', async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body as {
      email?: string;
      token?: string;
      newPassword?: string;
    };

    if (!email || !isValidEmail(email) || !token || !newPassword) {
      res.status(400).json({ error: 'Email, reset token, and new password are required.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    const userRow = await findUserAuthByEmail(email.trim().toLowerCase());
    if (!userRow || !userRow.reset_token_hash || !userRow.reset_token_expires_at) {
      res.status(400).json({ error: 'Invalid or expired reset token.' });
      return;
    }

    if (new Date(userRow.reset_token_expires_at).getTime() < Date.now()) {
      res.status(400).json({ error: 'Reset token has expired. Please request a new one.' });
      return;
    }

    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
    if (tokenHash !== userRow.reset_token_hash) {
      res.status(400).json({ error: 'Invalid or expired reset token.' });
      return;
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await updatePasswordFromReset(userRow.id, newHash);

    res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (error) {
    next(error);
  }
});
