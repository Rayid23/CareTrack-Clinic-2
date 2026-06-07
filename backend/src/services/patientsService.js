const repo = require('../repositories/genericRepository');

function list() {
  return repo.list('patients');
}

function getById(id) {
  return repo.getById('patients', id);
}

function create(payload) {
  return repo.create('patients', payload);
}

function update(id, payload) {
  return repo.update('patients', id, payload);
}

function remove(id) {
  return repo.remove('patients', id);
}

module.exports = { list, getById, create, update, remove };
