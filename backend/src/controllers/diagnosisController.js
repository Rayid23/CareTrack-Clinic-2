const service = require('../services/diagnosesService');

function list(req, res) {
  res.json(service.list());
}

function getById(req, res) {
  const item = service.getById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}

function create(req, res) {
  const item = service.create(req.body);
  res.status(201).json(item);
}

function update(req, res) {
  const updated = service.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
}

function remove(req, res) {
  service.remove(req.params.id);
  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
