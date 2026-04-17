const express  = require('express');
const router   = express.Router();
const { PrismaClient } = require('@prisma/client');
const AppError = require('./utils/AppError');

const prisma = new PrismaClient();

// POST /users
async function createUser(req, res, next) {
  const { name, email } = req.body;

  // BUG 04 FIXED — Input validation added before touching the database.
  if (!name || !email) {
    return next(new AppError('Name and email are required', 400));
  }

  try {
    const user = await prisma.user.create({ data: { name, email } });

    // BUG 02 FIXED — 201 Created is the correct status for a POST.
    res.status(201).json(user);
  } catch (error) {
    // BUG 07 & 08 FIXED — next(error) correctly passes errors (like P2002) 
    // to the central error handler instead of swallowing them.
    next(error);
  }
}

// GET /users/:id
async function getUser(req, res, next) {
  try {
    const id = parseInt(req.params.id);

    // BUG 01 FIXED — await added. 
    const user = await prisma.user.findUnique({ where: { id } });

    // BUG 03 FIXED — Null guard added before accessing properties.
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    next(err);
  }
}

// DELETE /users/:id 
async function deleteUser(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

router.post('/', createUser);
router.get('/:id', getUser);
router.delete('/:id', deleteUser);

module.exports = router;