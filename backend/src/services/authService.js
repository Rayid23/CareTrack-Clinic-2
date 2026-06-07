const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const userRepo = require('../repositories/userRepository');

const JWT_SECRET = process.env.JWT_SECRET || 'caretrack_secret_change_me';
const TOKEN_EXP = '8h';

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

async function authenticate(username, password) {
  const user = userRepo.findByUsername(username);
  if (!user) return null;

  // Accept either bcrypt-hashed or plain password for seeded DB
  const ok = await bcrypt.compare(password, user.password).catch(() => false);
  if (!ok && user.password === password) {
    // fallback to plain match (for initial seeds)
  } else if (!ok) {
    return null;
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_EXP });
  return { user: sanitizeUser(user), token };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

module.exports = { authenticate, verifyToken };
