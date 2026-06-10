const express = require('express');
const router = express.Router();
const messagesModel = require('../models/messages');
const leadsModel = require('../models/leads');
const templatesModel = require('../models/templates');

// GET /api/messages — inbox view (all messages with lead info)
router.get('/', (req, res) => {
  try {
    const messages = messagesModel.getAll(req.app.locals.db, 100);
    res.json({ data: messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/messages/generate — AI response generation
router.post('/generate', async (req, res) => {
  try {
    const { leadId, channel, templateId, customContext } = req.body;
    if (!leadId) return res.status(400).json({ error: 'leadId is required' });

    const lead = leadsModel.getById(req.app.locals.db, leadId);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const history = messagesModel.getByLead(req.app.locals.db, leadId);
    const lastInbound = [...history].reverse().find(m => m.direction === 'inbound');

    let templateContext = '';
    if (templateId) {
      const template = templatesModel.getById(req.app.locals.db, templateId);
      if (template) templateContext = `\n\nUse this template as a starting point and personalise it:\n${template.content}`;
    }

    const conversationHistory = history.slice(-6).map(m =>
      `[${m.direction === 'inbound' ? 'Customer' : 'Sales Rep'} via ${m.channel}]: ${m.content}`
    ).join('\n\n');

    const prompt = `You are a professional sales representative for a construction company. Write a concise, helpful sales reply to the following lead.

Lead: ${lead.name} from ${lead.company}
Channel: ${channel || 'email'}
Lead Status: ${lead.status}
${customContext ? `Additional context: ${customContext}` : ''}

Recent conversation:
${conversationHistory}

Latest message from customer:
${lastInbound ? lastInbound.content : '(No previous messages — this is the first response)'}
${templateContext}

Write a professional, warm reply that:
- Addresses their specific construction needs
- Shows expertise in construction (earthworks, civil, structural, commercial)
- Offers clear next steps
- Is appropriately brief (3–5 short paragraphs max)
- Does NOT use placeholder brackets like [Name] — fill them in with real values from the lead data
- Signs off as "The QServices Team"`;

    const openaiKey = process.env.OPENAI_API_KEY;

    if (openaiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 600,
          temperature: 0.7,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'OpenAI error');
      const generated = data.choices[0].message.content.trim();
      return res.json({ data: { content: generated, aiGenerated: true } });
    }

    // Fallback: rule-based construction response when no OpenAI key
    const fallbackResponses = [
      `Hi ${lead.name},\n\nThank you for reaching out to QServices. We've reviewed your enquiry and would love to assist with your project at ${lead.company}.\n\nWe specialise in civil construction, earthworks, and commercial builds, and we're confident we can deliver excellent value for your requirements.\n\nCould we schedule a brief call this week to discuss the specifics? I'm available Tuesday–Thursday, 9am–4pm.\n\nBest regards,\nThe QServices Team`,
      `Hello ${lead.name},\n\nGreat to hear from you! Your project sounds like an excellent fit for our capabilities at QServices.\n\nWe'd like to arrange a site visit to properly assess the scope and give you accurate pricing. Our estimator can typically be on site within 48–72 hours.\n\nPlease let us know a convenient time and we'll confirm immediately.\n\nBest regards,\nThe QServices Team`,
      `Hi ${lead.name},\n\nThank you for considering QServices for your construction project. We've worked on dozens of similar projects for clients like ${lead.company} and consistently deliver on time and within budget.\n\nI'll have our senior estimator put together a preliminary quote based on the information you've provided. Expect to hear back within 2 business days.\n\nDo you have any drawings or specifications you could share in the meantime?\n\nBest regards,\nThe QServices Team`,
    ];
    const fallback = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    res.json({ data: { content: fallback, aiGenerated: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/messages/send — save a sent message
router.post('/send', (req, res) => {
  try {
    const { leadId, channel, content, aiGenerated } = req.body;
    if (!leadId) return res.status(400).json({ error: 'leadId is required' });
    if (!content || !content.trim()) return res.status(400).json({ error: 'content is required' });

    const lead = leadsModel.getById(req.app.locals.db, leadId);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const message = messagesModel.create(req.app.locals.db, {
      leadId,
      channel: channel || 'outlook',
      direction: 'outbound',
      content: content.trim(),
      aiGenerated: aiGenerated || false,
      sentAt: new Date().toISOString(),
    });

    // Auto-advance status from 'new' to 'contacted' on first outbound
    if (lead.status === 'new') {
      leadsModel.update(req.app.locals.db, leadId, { status: 'contacted' });
    }

    res.status(201).json({ data: message });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
