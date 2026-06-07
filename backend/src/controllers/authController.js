const authService = require('../services/authService');

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });
  const result = await authService.authenticate(username, password);
  if (!result) return res.status(401).json({ error: 'Invalid credentials' });
  res.json(result);
}

function logout(req, res) {
  // Stateless JWT — logout handled on client by discarding token
  res.json({ ok: true });
}

module.exports = { login, logout };
