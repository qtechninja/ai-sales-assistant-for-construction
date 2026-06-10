function getAll(db) {
  return db.prepare('SELECT * FROM leads ORDER BY createdAt DESC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM leads WHERE id = ?').get(id);
}

function create(db, { name, company, phone, email, status, source }) {
  const result = db.prepare(`
    INSERT INTO leads (name, company, phone, email, status, source)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, company, phone || null, email || null, status || 'new', source || 'whatsapp');
  return getById(db, result.lastInsertRowid);
}

function update(db, id, fields) {
  const allowed = ['name', 'company', 'phone', 'email', 'status', 'source'];
  const updates = Object.keys(fields).filter(k => allowed.includes(k));
  if (!updates.length) return getById(db, id);
  const set = updates.map(k => `${k} = ?`).join(', ');
  const values = updates.map(k => fields[k]);
  db.prepare(`UPDATE leads SET ${set} WHERE id = ?`).run(...values, id);
  return getById(db, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM leads WHERE id = ?').run(id);
}

function getStats(db) {
  const statusCounts = db.prepare(`
    SELECT status, COUNT(*) as count FROM leads GROUP BY status
  `).all();
  const total = db.prepare('SELECT COUNT(*) as count FROM leads').get();
  const recentCount = db.prepare(`
    SELECT COUNT(*) as count FROM leads WHERE createdAt >= datetime('now', '-7 days')
  `).get();
  return { statusCounts, total: total.count, recentCount: recentCount.count };
}

module.exports = { getAll, getById, create, update, remove, getStats };
