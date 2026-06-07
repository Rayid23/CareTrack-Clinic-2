function checkAdminRole(req, res, next) {
  const user = req.user;
  if (!user) return res.status(401).json({ error: 'Missing authenticated user' });
  const role = (user.role || '').toString().toLowerCase();
  if (role !== 'admin') return res.status(403).json({ error: 'Forbidden: admin only' });
  next();
}

module.exports = { checkAdminRole };
