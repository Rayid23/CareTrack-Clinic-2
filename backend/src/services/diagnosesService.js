const repo = require('../repositories/genericRepository');

function list() {
  return repo.list('diagnoses');
}

function getById(id) {
  return repo.getById('diagnoses', id);
}

function create(payload) {
  return repo.create('diagnoses', payload);
}

function update(id, payload) {
  return repo.update('diagnoses', id, payload);
}

function remove(id) {
  return repo.remove('diagnoses', id);
}

module.exports = { list, getById, create, update, remove };
