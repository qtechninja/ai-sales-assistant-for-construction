function getByLead(db, leadId) {
  return db.prepare('SELECT * FROM messages WHERE leadId = ? ORDER BY createdAt ASC').all(leadId);
}

function getAll(db, limit = 50) {
  return db.prepare(`
    SELECT m.*, l.name as leadName, l.company as leadCompany, l.status as leadStatus
    FROM messages m
    JOIN leads l ON l.id = m.leadId
    ORDER BY m.createdAt DESC
    LIMIT ?
  `).all(limit);
}

function create(db, { leadId, channel, direction, content, aiGenerated, sentAt }) {
  const result = db.prepare(`
    INSERT INTO messages (leadId, channel, direction, content, aiGenerated, sentAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(leadId, channel, direction, content, aiGenerated ? 1 : 0, sentAt || null);
  return db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
}

function getUnreadCounts(db) {
  return db.prepare(`
    SELECT leadId, COUNT(*) as count
    FROM messages
    WHERE direction = 'inbound' AND sentAt IS NULL
    GROUP BY leadId
  `).all();
}

module.exports = { getByLead, getAll, create, getUnreadCounts };
