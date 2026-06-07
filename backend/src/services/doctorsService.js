const repo = require('../repositories/genericRepository');

function list() {
  return repo.list('doctors');
}

function getById(id) {
  return repo.getById('doctors', id);
}

function create(payload) {
  return repo.create('doctors', payload);
}

function update(id, payload) {
  return repo.update('doctors', id, payload);
}

function remove(id) {
  return repo.remove('doctors', id);
}

module.exports = { list, getById, create, update, remove };
