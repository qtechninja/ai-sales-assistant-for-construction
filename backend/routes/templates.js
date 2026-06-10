const express = require('express');
const router = express.Router();
const templatesModel = require('../models/templates');

const VALID_CATEGORIES = ['quote', 'site-visit', 'follow-up', 'scope', 'next-steps', 'general'];

// GET /api/templates
router.get('/', (req, res) => {
  try {
    const templates = templatesModel.getAll(req.app.locals.db);
    res.json({ data: templates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/templates/:id
router.get('/:id', (req, res) => {
  try {
    const template = templatesModel.getById(req.app.locals.db, req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json({ data: template });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/templates
router.post('/', (req, res) => {
  try {
    const { name, category, content } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
    if (!category || !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}` });
    }
    if (!content || !content.trim()) return res.status(400).json({ error: 'Content is required' });
    const template = templatesModel.create(req.app.locals.db, { name: name.trim(), category, content: content.trim() });
    res.status(201).json({ data: template });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/templates/:id
router.put('/:id', (req, res) => {
  try {
    const template = templatesModel.getById(req.app.locals.db, req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    const { name, category, content } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
    if (!category || !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}` });
    }
    if (!content || !content.trim()) return res.status(400).json({ error: 'Content is required' });
    const updated = templatesModel.update(req.app.locals.db, req.params.id, { name: name.trim(), category, content: content.trim() });
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/templates/:id
router.delete('/:id', (req, res) => {
  try {
    const template = templatesModel.getById(req.app.locals.db, req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    templatesModel.remove(req.app.locals.db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
