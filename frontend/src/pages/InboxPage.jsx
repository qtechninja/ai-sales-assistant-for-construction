import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Mail, Send, Sparkles, ChevronRight, Zap, FileText } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';

function ChannelIcon({ channel }) {
  if (channel === 'whatsapp') return <div className="flex items-center justify-center w-7 h-7 bg-emerald-500 rounded-full"><MessageSquare className="w-3.5 h-3.5 text-white" /></div>;
  return <div className="flex items-center justify-center w-7 h-7 bg-blue-500 rounded-full"><Mail className="w-3.5 h-3.5 text-white" /></div>;
}

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
}

export default function InboxPage() {
  const [leads, setLeads] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [error, setError] = useState(null);
  const [draft, setDraft] = useState('');
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [webhookLoading, setWebhookLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const messagesEndRef = useRef(null);
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/leads')
      .then(r => {
        setLeads(r.data);
        if (r.data.length) setSelectedLead(r.data[0]);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
    api.get('/templates').then(r => setTemplates(r.data));
  }, []);

  useEffect(() => {
    if (!selectedLead) return;
    setMsgLoading(true);
    setDraft('');
    api.get(`/leads/${selectedLead.id}/messages`)
      .then(r => setMessages(r.data))
      .catch(() => setMessages([]))
      .finally(() => setMsgLoading(false));
  }, [selectedLead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function generateReply() {
    if (!selectedLead) return;
    setGenerating(true);
    try {
      const res = await api.post('/messages/generate', {
        leadId: selectedLead.id,
        channel: selectedLead.source === 'outlook' ? 'outlook' : 'whatsapp',
      });
      setDraft(res.data.content);
      addToast('AI reply generated', 'success');
    } catch (err) {
      addToast('Failed to generate reply: ' + err.message, 'error');
    } finally {
      setGenerating(false);
    }
  }

  async function sendMessage() {
    if (!draft.trim() || !selectedLead) return;
    setSending(true);
    try {
      const res = await api.post('/messages/send', {
        leadId: selectedLead.id,
        channel: selectedLead.source === 'outlook' ? 'outlook' : 'whatsapp',
        content: draft.trim(),
        aiGenerated: false,
      });
      setMessages(prev => [...prev, res.data]);
      setDraft('');
      // refresh leads to pick up status change
      api.get('/leads').then(r => setLeads(r.data));
      addToast('Message sent', 'success');
    } catch (err) {
      addToast('Send failed: ' + err.message, 'error');
    } finally {
      setSending(false);
    }
  }

  async function triggerWebhook() {
    if (!selectedLead) return;
    setWebhookLoading(true);
    try {
      await api.post('/webhooks/make', { leadId: selectedLead.id, scenario: 'lead-followup' });
      addToast(`Make.com triggered for ${selectedLead.name}`, 'success');
    } catch (err) {
      addToast('Webhook failed: ' + err.message, 'error');
    } finally {
      setWebhookLoading(false);
    }
  }

  function useTemplate(tmpl) {
    setDraft(tmpl.content.replace('[Name]', selectedLead?.name || '').replace('[Company]', selectedLead?.company || ''));
    setTemplateModal(false);
  }

  if (loading) return <LoadingPage />;
  if (error) return (
    <div className="card card-body text-center py-12">
      <p className="text-red-600">{error}</p>
      <button className="btn-secondary mt-4" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  const filteredLeads = leads.filter(l => {
    if (filter === 'all') return true;
    return l.source === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Unified Inbox</h1>
          <p className="text-sm text-gray-500 mt-0.5">WhatsApp & Outlook messages in one view</p>
        </div>
        <div className="flex gap-2">
          {['all', 'whatsapp', 'outlook'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {f === 'all' ? 'All' : f === 'whatsapp' ? 'WhatsApp' : 'Outlook'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[600px]">
        {/* Lead list */}
        <div className="card overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-medium text-gray-500">{filteredLeads.length} conversations</p>
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-gray-50">
            {filteredLeads.length === 0 ? (
              <EmptyState icon={MessageSquare} title="No conversations" />
            ) : filteredLeads.map(lead => (
              <button
                key={lead.id}
                onClick={() => setSelectedLead(lead)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${selectedLead?.id === lead.id ? 'bg-primary-50 border-l-2 border-primary-600' : ''}`}
              >
                <div className="flex items-start gap-2.5">
                  <ChannelIcon channel={lead.source} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-medium text-gray-900 truncate">{lead.name}</span>
                      <Badge value={lead.status} />
                    </div>
                    <p className="text-xs text-gray-500 truncate">{lead.company}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Conversation view */}
        <div className="card lg:col-span-2 flex flex-col min-h-[600px]">
          {!selectedLead ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState icon={MessageSquare} title="Select a conversation" description="Choose a lead from the left to view their messages" />
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">{selectedLead.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{selectedLead.company}</span>
                    <Badge value={selectedLead.source} />
                  </div>
                </div>
                <button
                  onClick={triggerWebhook}
                  disabled={webhookLoading}
                  className="btn-secondary text-xs gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" />
                  {webhookLoading ? 'Firing…' : 'Trigger Make.com'}
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {msgLoading ? (
                  <div className="flex justify-center py-8"><LoadingSpinner /></div>
                ) : messages.length === 0 ? (
                  <EmptyState icon={MessageSquare} title="No messages yet" description="Generate an AI reply to start the conversation" />
                ) : messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm whitespace-pre-wrap ${
                      msg.direction === 'outbound'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {msg.content}
                      <div className={`flex items-center gap-1.5 mt-1.5 text-xs ${msg.direction === 'outbound' ? 'text-primary-200 justify-end' : 'text-gray-400'}`}>
                        {msg.aiGenerated ? <><Sparkles className="w-3 h-3" /> AI</> : null}
                        <span>{formatTime(msg.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <div className="border-t border-gray-100 p-4 space-y-3">
                <textarea
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sendMessage(); }}
                  placeholder="Type a reply… (⌘↵ to send)"
                  rows={4}
                  className="input-field resize-none text-sm"
                />
                <div className="flex items-center gap-2">
                  <button onClick={generateReply} disabled={generating} className="btn-secondary text-xs gap-1.5">
                    {generating ? <LoadingSpinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {generating ? 'Generating…' : 'AI Reply'}
                  </button>
                  <button onClick={() => setTemplateModal(true)} className="btn-secondary text-xs gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> Templates
                  </button>
                  <button
                    onClick={sendMessage}
                    disabled={!draft.trim() || sending}
                    className="btn-primary text-xs gap-1.5 ml-auto"
                  >
                    {sending ? <LoadingSpinner size="sm" /> : <Send className="w-3.5 h-3.5" />}
                    {sending ? 'Sending…' : 'Send'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Template picker */}
      <Modal open={templateModal} onClose={() => setTemplateModal(false)} title="Choose a Template" size="lg">
        <div className="p-6 space-y-3">
          {templates.length === 0 ? (
            <EmptyState icon={FileText} title="No templates yet" />
          ) : templates.map(tmpl => (
            <button
              key={tmpl.id}
              onClick={() => useTemplate(tmpl)}
              className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900">{tmpl.name}</span>
                <Badge value={tmpl.category} />
              </div>
              <p className="text-xs text-gray-500 line-clamp-2">{tmpl.content}</p>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
