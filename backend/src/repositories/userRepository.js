const { readDB, writeDB, getNextId } = require('../db');

function findByUsername(username) {
  const db = readDB();
  const users = db.users || [];
  return users.find(u => u.username === username);
}

function findById(id) {
  const db = readDB();
  const users = db.users || [];
  return users.find(u => u.id === id);
}

function createUser(user) {
  const db = readDB();
  const users = db.users || [];
  const newUser = { id: getNextId(users), ...user };
  users.push(newUser);
  db.users = users;
  writeDB(db);
  return newUser;
}

module.exports = { findByUsername, findById, createUser };
