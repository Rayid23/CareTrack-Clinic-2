const { readDB, writeDB, getNextId } = require('../db');

function list(entity) {
  const db = readDB();
  return db[entity] || [];
}

function getById(entity, id) {
  const db = readDB();
  return (db[entity] || []).find(i => i.id === Number(id));
}

function create(entity, payload) {
  const db = readDB();
  const items = db[entity] || [];
  const newItem = { id: getNextId(items), ...payload };
  items.push(newItem);
  db[entity] = items;
  writeDB(db);
  return newItem;
}

function update(entity, id, payload) {
  const db = readDB();
  const items = db[entity] || [];
  const idx = items.findIndex(i => i.id === Number(id));
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...payload };
  db[entity] = items;
  writeDB(db);
  return items[idx];
}

function remove(entity, id) {
  const db = readDB();
  db[entity] = (db[entity] || []).filter(i => i.id !== Number(id));
  writeDB(db);
}

module.exports = { list, getById, create, update, remove };
