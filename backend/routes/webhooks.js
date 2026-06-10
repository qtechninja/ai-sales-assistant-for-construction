const express = require('express');
const router = express.Router();
const leadsModel = require('../models/leads');

// POST /api/webhooks/make
router.post('/make', async (req, res) => {
  try {
    const { leadId, scenario, payload } = req.body;
    const webhookUrl = process.env.MAKE_WEBHOOK_URL;

    let lead = null;
    if (leadId) {
      lead = leadsModel.getById(req.app.locals.db, leadId);
    }

    const webhookPayload = {
      scenario: scenario || 'construction-lead-followup',
      timestamp: new Date().toISOString(),
      lead: lead ? {
        id: lead.id,
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        status: lead.status,
        source: lead.source,
      } : null,
      ...(payload || {}),
    };

    if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(webhookPayload),
      });
      const text = await response.text();
      return res.json({ data: { triggered: true, status: response.status, response: text } });
    }

    // No webhook URL configured — return simulated success for demo
    res.json({
      data: {
        triggered: true,
        simulated: true,
        message: 'Make.com webhook triggered successfully (demo mode — set MAKE_WEBHOOK_URL to connect real scenario)',
        payload: webhookPayload,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
