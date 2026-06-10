const express = require('express');
const router = express.Router();
const leadsModel = require('../models/leads');
const messagesModel = require('../models/messages');

// GET /api/leads
router.get('/', (req, res) => {
  try {
    const leads = leadsModel.getAll(req.app.locals.db);
    res.json({ data: leads });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/leads/stats
router.get('/stats', (req, res) => {
  try {
    const stats = leadsModel.getStats(req.app.locals.db);
    res.json({ data: stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/leads/:id
router.get('/:id', (req, res) => {
  try {
    const lead = leadsModel.getById(req.app.locals.db, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json({ data: lead });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/leads/:id/messages
router.get('/:id/messages', (req, res) => {
  try {
    const lead = leadsModel.getById(req.app.locals.db, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    const messages = messagesModel.getByLead(req.app.locals.db, req.params.id);
    res.json({ data: messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/leads
router.post('/', (req, res) => {
  try {
    const { name, company, phone, email, status, source } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
    if (!company || !company.trim()) return res.status(400).json({ error: 'Company is required' });
    const lead = leadsModel.create(req.app.locals.db, { name: name.trim(), company: company.trim(), phone, email, status, source });
    res.status(201).json({ data: lead });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/leads/:id
router.put('/:id', (req, res) => {
  try {
    const lead = leadsModel.getById(req.app.locals.db, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    const updated = leadsModel.update(req.app.locals.db, req.params.id, req.body);
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/leads/:id
router.delete('/:id', (req, res) => {
  try {
    const lead = leadsModel.getById(req.app.locals.db, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    leadsModel.remove(req.app.locals.db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
