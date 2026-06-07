const authService = require('../services/authService');
const userRepo = require('../repositories/userRepository');

function jwtMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = auth.split(' ')[1];
  const payload = authService.verifyToken(token);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });
  const user = userRepo.findById(payload.id);
  if (!user) return res.status(401).json({ error: 'User not found' });
  req.user = user;
  next();
}

module.exports = { jwtMiddleware };
