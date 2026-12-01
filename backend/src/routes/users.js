// v2 (usability): list staff so the UI can offer pickers instead of
// making people type emails or UUIDs (collaborators, waiter filter).
// Read-only; returns names/emails only.
const express = require('express');
const prisma = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/users/waiters
router.get('/waiters', auth, async (_req, res, next) => {
  try {
    const waiters = await prisma.user.findMany({
      where: { role: 'WAITER' },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true },
    });
    res.json({ waiters });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
