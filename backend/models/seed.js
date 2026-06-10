function seedDatabase(db) {
  const leadCount = db.prepare('SELECT COUNT(*) as count FROM leads').get();
  if (leadCount.count > 0) return;

  const insertLead = db.prepare(`
    INSERT INTO leads (name, company, phone, email, status, source, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMessage = db.prepare(`
    INSERT INTO messages (leadId, channel, direction, content, aiGenerated, sentAt, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTemplate = db.prepare(`
    INSERT INTO templates (name, category, content, createdAt) VALUES (?, ?, ?, ?)
  `);

  const leads = [
    { name: 'Marcus Thompson', company: 'Thompson Civil Works', phone: '+1 (555) 201-4838', email: 'marcus@thompsoncivil.com', status: 'new', source: 'whatsapp', createdAt: '2026-06-10 08:15:00' },
    { name: 'Sarah Chen', company: 'Chen & Partners Development', phone: '+1 (555) 334-9021', email: 'sarah.chen@chenpdev.com', status: 'contacted', source: 'outlook', createdAt: '2026-06-09 14:30:00' },
    { name: 'Derek Russo', company: 'Russo Build Group', phone: '+1 (555) 472-6610', email: 'derek@russobuild.com', status: 'quoted', source: 'whatsapp', createdAt: '2026-06-08 11:00:00' },
    { name: 'Linda Okafor', company: 'Okafor Contractors Inc', phone: '+1 (555) 551-8843', email: 'linda@okaforci.com', status: 'closed', source: 'outlook', createdAt: '2026-06-07 09:45:00' },
    { name: 'James Whitfield', company: 'Whitfield Structures', phone: '+1 (555) 693-3377', email: 'james@whitfieldst.com', status: 'new', source: 'whatsapp', createdAt: '2026-06-11 07:20:00' },
    { name: 'Patricia Nguyen', company: 'Nguyen Commercial Build', phone: '+1 (555) 712-0045', email: 'patricia@nguyen-cb.com', status: 'contacted', source: 'outlook', createdAt: '2026-06-10 16:00:00' },
    { name: 'Robert Kim', company: 'Kim Infrastructure LLC', phone: '+1 (555) 824-5591', email: 'rkim@kiminfra.com', status: 'quoted', source: 'whatsapp', createdAt: '2026-06-09 10:15:00' },
    { name: 'Angela Davis', company: 'Davis Commercial Properties', phone: '+1 (555) 945-2288', email: 'angela@daviscp.com', status: 'new', source: 'outlook', createdAt: '2026-06-11 09:00:00' },
    { name: 'Carlos Mendes', company: 'Mendes Excavation & Grading', phone: '+1 (555) 106-7734', email: 'carlos@mendesexcav.com', status: 'contacted', source: 'whatsapp', createdAt: '2026-06-10 12:30:00' },
    { name: 'Fiona Larson', company: 'Larson Steel Fabrication', phone: '+1 (555) 237-4499', email: 'fiona@larsonsteel.com', status: 'closed', source: 'outlook', createdAt: '2026-06-05 08:00:00' },
  ];

  const insertedIds = [];
  for (const lead of leads) {
    const result = insertLead.run(lead.name, lead.company, lead.phone, lead.email, lead.status, lead.source, lead.createdAt);
    insertedIds.push(result.lastInsertRowid);
  }

  const messages = [
    // Marcus Thompson (new, whatsapp) - id 0
    [insertedIds[0], 'whatsapp', 'inbound', "Hey, I saw your company online. We have a 3,000 sq ft warehouse project starting next month. Can you send over pricing for concrete foundations and steel framing?", 0, '2026-06-10 08:15:00', '2026-06-10 08:15:00'],

    // Sarah Chen (contacted, outlook) - id 1
    [insertedIds[1], 'outlook', 'inbound', "Hello, I'm reaching out regarding a mixed-use development in the downtown area. We're looking for a general contractor to handle the civil works portion of a $2.4M project. Please let me know if you'd be interested in providing a quote.", 0, '2026-06-09 14:30:00', '2026-06-09 14:30:00'],
    [insertedIds[1], 'outlook', 'outbound', "Hi Sarah, Thank you for reaching out about your downtown mixed-use development — this sounds like exactly the kind of project we specialize in. We've successfully completed several similar civil works packages in the $1.5M–$3M range. I'd love to schedule a site visit this week to assess the scope and prepare a detailed quote. Are you available Thursday or Friday afternoon? Best regards, QServices Team", 1, '2026-06-09 15:10:00', '2026-06-09 15:10:00'],

    // Derek Russo (quoted, whatsapp) - id 2
    [insertedIds[2], 'whatsapp', 'inbound', "Hi there! We need a quote for a commercial parking structure — 4 levels, approx 200 spaces. Looking at starting construction in Q3. What's your timeline for quotes?", 0, '2026-06-08 11:00:00', '2026-06-08 11:00:00'],
    [insertedIds[2], 'whatsapp', 'outbound', "Hi Derek! Great to hear from you. A 4-level parking structure is well within our wheelhouse. We typically turn quotes around in 3–5 business days once we have the site drawings. I'll have our estimator reach out today to gather the specs. Expect a full quote by EOD Friday.", 1, '2026-06-08 11:45:00', '2026-06-08 11:45:00'],
    [insertedIds[2], 'whatsapp', 'inbound', "Perfect, thanks! Our architect will send over the CADs this afternoon.", 0, '2026-06-08 12:00:00', '2026-06-08 12:00:00'],

    // Linda Okafor (closed, outlook) - id 3
    [insertedIds[3], 'outlook', 'inbound', "Good morning, we have an urgent need for a 500m drainage pipeline installation. Project is already permitted. Can you mobilize within 2 weeks?", 0, '2026-06-07 09:45:00', '2026-06-07 09:45:00'],
    [insertedIds[3], 'outlook', 'outbound', "Good morning Linda, We can absolutely mobilize within your timeline. We have a crew available and all required equipment for pipeline installation up to 600mm diameter. I'm attaching our project capabilities and would like to arrange a call today to confirm the specs. Looking forward to working with you.", 1, '2026-06-07 10:15:00', '2026-06-07 10:15:00'],
    [insertedIds[3], 'outlook', 'inbound', "Excellent! We'd like to proceed. Please send the contract over when ready.", 0, '2026-06-07 14:00:00', '2026-06-07 14:00:00'],

    // James Whitfield (new, whatsapp) - id 4
    [insertedIds[4], 'whatsapp', 'inbound', "Morning! Looking for quotes on a 12-unit residential development. Earthworks, foundations, and framing. Budget around $800k. Any availability?", 0, '2026-06-11 07:20:00', '2026-06-11 07:20:00'],

    // Patricia Nguyen (contacted, outlook) - id 5
    [insertedIds[5], 'outlook', 'inbound', "Hello, I represent a commercial developer looking to break ground on a 15,000 sqft retail space. We're requesting proposals from 3 contractors. Could you submit by June 20?", 0, '2026-06-10 16:00:00', '2026-06-10 16:00:00'],
    [insertedIds[5], 'outlook', 'outbound', "Hello Patricia, We'd be glad to submit a proposal for your retail development project. 15,000 sqft is well within our capacity and we have relevant case studies to share. We'll have a detailed proposal to you by June 18 — two days ahead of your deadline. Could you share the site plans and any preliminary specs? That will help us provide the most accurate pricing.", 1, '2026-06-10 16:45:00', '2026-06-10 16:45:00'],

    // Robert Kim (quoted, whatsapp) - id 6
    [insertedIds[6], 'whatsapp', 'inbound', "Hi, we need road base and bitumen works for a 2km access road to our industrial site. Can you quote for Type 1 sub-base plus 40mm AC?", 0, '2026-06-09 10:15:00', '2026-06-09 10:15:00'],
    [insertedIds[6], 'whatsapp', 'outbound', "Hi Robert! Road base and bitumen is a core service for us. For a 2km access road with Type 1 sub-base and 40mm AC, I'd estimate we're looking at $180–$240k depending on existing ground conditions. I'll have our civil estimator do a proper take-off and send a formal quote within 48 hours. Does that work?", 1, '2026-06-09 10:50:00', '2026-06-09 10:50:00'],

    // Angela Davis (new, outlook) - id 7
    [insertedIds[7], 'outlook', 'inbound', "Hi there, I came across your work on the Riverside Commercial project. We have a similar 8,000 sqft office development in planning. Would love to discuss how you might be involved. Are you taking on new projects for Q4?", 0, '2026-06-11 09:00:00', '2026-06-11 09:00:00'],

    // Carlos Mendes (contacted, whatsapp) - id 8
    [insertedIds[8], 'whatsapp', 'inbound', "Hey! We need bulk earthworks done — about 15,000 cubic metres. Site prep for a data centre build. Timeline is tight, 6 weeks. Any chance you can quote?", 0, '2026-06-10 12:30:00', '2026-06-10 12:30:00'],
    [insertedIds[8], 'whatsapp', 'outbound', "Hi Carlos! 15,000m³ in 6 weeks is doable with the right fleet. We run D6/D8 dozers and 40t articulated dump trucks so we can move that volume comfortably. I'll get our earthworks manager to call you this afternoon to discuss the site conditions and confirm mobilisation timing. What's the best number to reach you?", 1, '2026-06-10 13:05:00', '2026-06-10 13:05:00'],

    // Fiona Larson (closed, outlook) - id 9
    [insertedIds[9], 'outlook', 'inbound', "Hello, we require structural steel fabrication and erection for a factory extension. Approx 800 sqm floor plate with mezzanine. Please advise if this is in scope for your team.", 0, '2026-06-05 08:00:00', '2026-06-05 08:00:00'],
    [insertedIds[9], 'outlook', 'outbound', "Good morning Fiona, Structural steel fabrication and erection is absolutely in scope — it's one of our strongest capabilities. An 800sqm factory extension with mezzanine is a project we'd approach in a 10–14 week programme. I'll have our structural team review your drawings and prepare a detailed erection plan with pricing. Can you share the engineer's drawings this week?", 1, '2026-06-05 09:00:00', '2026-06-05 09:00:00'],
    [insertedIds[9], 'outlook', 'inbound', "Drawings attached. Please proceed with the quote.", 0, '2026-06-05 11:00:00', '2026-06-05 11:00:00'],
    [insertedIds[9], 'outlook', 'outbound', "Thank you Fiona. We've reviewed the drawings and our formal quote is attached. Total project value: $312,500 inc. materials and erection. We're ready to mobilise on 30 days notice. Looking forward to working with Larson Steel.", 1, '2026-06-06 14:00:00', '2026-06-06 14:00:00'],
  ];

  for (const msg of messages) {
    insertMessage.run(...msg);
  }

  const templates = [
    ['Quote Follow-Up', 'quote', `Hi [Name],\n\nI wanted to follow up on the quote we sent over for [Project]. We put together pricing that we believe represents excellent value for the scope involved.\n\nKey highlights:\n- Competitive per-metre pricing on [material/service]\n- Mobilisation within [X] weeks\n- 12-month workmanship warranty\n\nAre you available for a quick call this week to walk through the numbers? We're happy to adjust scope if needed to fit your budget.\n\nBest regards,\n[Your Name]`],
    ['Site Visit Request', 'site-visit', `Hi [Name],\n\nThank you for your enquiry regarding [Project]. Before we can provide accurate pricing, we'd like to arrange a site visit to assess ground conditions and access.\n\nWe're available:\n- [Day 1], [Date] between 9am–12pm\n- [Day 2], [Date] between 1pm–4pm\n\nThe visit typically takes 45–60 minutes. We'll bring our site engineer and estimator so we can answer any technical questions on the spot.\n\nPlease let us know which time suits best.\n\nBest regards,\n[Your Name]`],
    ['Project Scope Confirmation', 'scope', `Hi [Name],\n\nFollowing our discussions, I'd like to confirm the agreed project scope for [Project Name]:\n\n**Scope of Works:**\n- [Item 1]\n- [Item 2]\n- [Item 3]\n\n**Exclusions:**\n- [Exclusion 1]\n- [Exclusion 2]\n\n**Key Assumptions:**\n- Site access available [days/times]\n- Client to supply [materials/drawings/permits]\n- Weather delays treated as provisional\n\nPlease confirm this aligns with your expectations before we finalise the contract.\n\nBest regards,\n[Your Name]`],
    ['Next Steps After Quote', 'next-steps', `Hi [Name],\n\nExcited to move forward with [Project]! Here are the next steps once you're happy with the quote:\n\n1. **Sign the contract** — we'll send a DocuSign link within 24 hours\n2. **Pay deposit** — 10% to secure the start date\n3. **Share site access details** — keys, codes, site induction requirements\n4. **Mobilisation** — our crew will be on site by [Date]\n\nWe aim to have [Milestone] completed within [X] weeks of mobilisation.\n\nAny questions, I'm just a message away.\n\nBest regards,\n[Your Name]`],
    ['Construction Materials Enquiry Response', 'general', `Hi [Name],\n\nThank you for your enquiry about [material/service]. Here's a quick overview of what we supply:\n\n**Available grades:** [Grade 1], [Grade 2]\n**Lead time:** [X] business days from order confirmation\n**Minimum order:** [Quantity]\n**Delivery:** Available metro and regional [location]\n\n**Indicative pricing (ex GST):**\n- [Item 1]: $[price] per [unit]\n- [Item 2]: $[price] per [unit]\n\nPrices valid for 30 days. Volume discounts available on orders over [threshold].\n\nWould you like to place an order or request a formal quote?\n\nBest regards,\n[Your Name]`],
    ['Urgent Response – Same Day', 'follow-up', `Hi [Name],\n\nThanks for reaching out — I can see this is time-sensitive and I want to make sure we respond quickly.\n\nI've flagged your enquiry with our [estimator/project manager] and you should receive a call within the next 2 hours.\n\nIn the meantime, could you send through any drawings or specifications? That will let us hit the ground running and get you a number faster.\n\nWe understand construction timelines are tight and we're here to support you.\n\nBest regards,\n[Your Name]`],
    ['Warranty & After-Sales', 'general', `Hi [Name],\n\nThank you for completing [Project] with us — it was a pleasure working with [Company].\n\nA quick note on your warranty coverage:\n- **Workmanship warranty:** 12 months from practical completion\n- **Structural elements:** 6 years statutory warranty (where applicable)\n- **Materials:** Backed by manufacturer warranties\n\nIf you notice anything during the defects period, please don't hesitate to contact us and we'll arrange a rectification visit at no charge.\n\nWe'd also love your feedback or a Google review if you're happy with the outcome — it makes a huge difference for our team.\n\nBest regards,\n[Your Name]`],
    ['Project Update Template', 'general', `Hi [Name],\n\nHere's your weekly update on [Project Name]:\n\n**This week:**\n- [Completed item 1]\n- [Completed item 2]\n\n**Next week:**\n- [Upcoming item 1]\n- [Upcoming item 2]\n\n**On track:** Yes / At risk: [Reason if applicable]\n\n**Current spend vs budget:** $[X] of $[Y] ([Z]%)\n\nPlease let us know if you have any questions or need to adjust priorities.\n\nBest regards,\n[Your Name]`],
  ];

  for (const [name, category, content] of templates) {
    insertTemplate.run(name, category, content, new Date().toISOString());
  }
}

module.exports = { seedDatabase };
