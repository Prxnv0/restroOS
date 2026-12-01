// v2 (usability + staff management)
//
//   GET   /api/users/waiters             any signed-in user: active waiters for pickers
//   GET   /api/users                     manager: all staff with status
//   POST  /api/users                     manager: add a waiter, returns a one-time temporary password
//   POST  /api/users/:id/reset-password  manager: new temporary password for a waiter
//   PATCH /api/users/:id                 manager: deactivate / reactivate a waiter
//
// Users are never deleted: orders, lines, notes and history point at them,
// so a waiter who leaves is deactivated instead. A deactivated user can't
// sign in, and any session they still have stops working (see middleware/auth).
const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const Joi = require('joi');
const prisma = require('../db');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/authorize');
const AppError = require('../utils/errors');

const router = express.Router();

// Readable temporary password: no 0/O/1/l/I so it can be read out or written down.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
function tempPassword() {
  const pick = (n) => Array.from(crypto.randomBytes(n), (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `${pick(4)}-${pick(4)}-${pick(4)}`;
}

function joiCheck(schema, body) {
  const { error, value } = schema.validate(body, { abortEarly: false });
  if (error) throw AppError.BAD_REQUEST(error.details.map((d) => d.message).join('; '));
  return value;
}

const OPEN = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'];

// ── GET /api/users/waiters ──────────────────────────────────────────────
router.get('/waiters', auth, async (_req, res, next) => {
  try {
    const waiters = await prisma.user.findMany({
      where: { role: 'WAITER', isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true },
    });
    res.json({ waiters });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/users (manager) ────────────────────────────────────────────
router.get('/', auth, requireRole('MANAGER'), async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ isActive: 'desc' }, { role: 'asc' }, { name: 'asc' }],
      select: {
        id: true, name: true, email: true, role: true, isActive: true,
        mustChangePassword: true, createdAt: true,
        _count: {
          select: { ordersAsPrimary: { where: { status: { in: OPEN }, archivedAt: null } } },
        },
      },
    });
    res.json({
      users: users.map(({ _count, ...u }) => ({ ...u, openOrders: _count.ordersAsPrimary })),
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/users (manager) ───────────────────────────────────────────
const createSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().lowercase().email().max(254).required(),
});

router.post('/', auth, requireRole('MANAGER'), async (req, res, next) => {
  try {
    const value = joiCheck(createSchema, req.body);
    const existing = await prisma.user.findUnique({ where: { email: value.email } });
    if (existing) {
      throw AppError.CONFLICT(
        existing.isActive
          ? 'Someone already uses this email.'
          : 'This email belongs to a deactivated account. Reactivate it instead.'
      );
    }
    const password = tempPassword();
    const user = await prisma.user.create({
      data: {
        name: value.name,
        email: value.email,
        role: 'WAITER',
        passwordHash: await bcrypt.hash(password, 10),
        mustChangePassword: true,
      },
      select: { id: true, name: true, email: true, role: true, isActive: true, mustChangePassword: true, createdAt: true },
    });
    // The temporary password is returned once and never stored in plain text.
    res.status(201).json({ user: { ...user, openOrders: 0 }, temporary_password: password });
  } catch (err) {
    next(err);
  }
});

// Shared guard: managers can only manage waiter accounts, and never their own.
async function findManagedWaiter(req) {
  if (req.params.id === req.user.id) throw AppError.BAD_REQUEST("You can't change your own account here.");
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw AppError.NOT_FOUND('User');
  if (user.role !== 'WAITER') throw AppError.FORBIDDEN('Only waiter accounts can be managed here.');
  return user;
}

// ── POST /api/users/:id/reset-password (manager) ────────────────────────
router.post('/:id/reset-password', auth, requireRole('MANAGER'), async (req, res, next) => {
  try {
    const user = await findManagedWaiter(req);
    if (!user.isActive) throw AppError.BAD_REQUEST('Reactivate this account before resetting the password.');
    const password = tempPassword();
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(password, 10), mustChangePassword: true },
    });
    res.json({ temporary_password: password });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/users/:id (manager) ──────────────────────────────────────
const updateSchema = Joi.object({ is_active: Joi.boolean().required() });

router.patch('/:id', auth, requireRole('MANAGER'), async (req, res, next) => {
  try {
    const value = joiCheck(updateSchema, req.body);
    const user = await findManagedWaiter(req);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { isActive: value.is_active },
      select: { id: true, name: true, email: true, role: true, isActive: true, mustChangePassword: true, createdAt: true },
    });
    auth.forgetUser(user.id); // takes effect on their very next request
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
