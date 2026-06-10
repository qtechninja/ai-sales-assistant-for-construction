# MVP Plan: AI Sales Assistant for Construction

## Description
A unified AI-powered sales inbox that generates OpenAI responses to WhatsApp and Outlook messages, with a Make.com webhook trigger to automate the follow-up workflow for construction leads.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Unified inbox — simulated WhatsApp Business and Outlook 365 messages in one view, tagged by channel and lead
2. AI reply composer — OpenAI GPT-4o generates context-aware sales responses tuned for construction (quotes, site visits, materials)
3. Lead pipeline board — Kanban columns (New → Contacted → Quoted → Closed) with per-lead conversation history
4. Make.com webhook trigger — one-click button fires a real Make.com scenario webhook to demonstrate end-to-end automation
5. Response templates — library of construction-specific snippets (quote follow-up, project scope, next steps) injected into AI prompts

## Pages
- Dashboard
- Inbox
- Leads
- Templates

## API Endpoints
- GET /api/leads
- POST /api/leads
- GET /api/leads/:id/messages
- POST /api/messages/generate
- POST /api/messages/send
- POST /api/webhooks/make
- GET /api/templates
- POST /api/templates

## Data Models
### Lead
Fields: id, name, company, phone, email, status, source, createdAt

### Message
Fields: id, leadId, channel, direction, content, aiGenerated, sentAt, createdAt

### Template
Fields: id, name, category, content, createdAt
