function getAll(db) {
  return db.prepare('SELECT * FROM templates ORDER BY category, name').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
}

function create(db, { name, category, content }) {
  const result = db.prepare(`
    INSERT INTO templates (name, category, content) VALUES (?, ?, ?)
  `).run(name, category, content);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, { name, category, content }) {
  db.prepare(`
    UPDATE templates SET name = ?, category = ?, content = ? WHERE id = ?
  `).run(name, category, content, id);
  return getById(db, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM templates WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, remove };
