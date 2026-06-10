import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, MessageSquare, ArrowRight, ChevronRight, Zap } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';

const STATUSES = ['new', 'contacted', 'quoted', 'closed'];

const STATUS_COLORS = {
  new: 'border-t-primary-500',
  contacted: 'border-t-amber-400',
  quoted: 'border-t-violet-500',
  closed: 'border-t-emerald-500',
};

const STATUS_BG = {
  new: 'bg-gray-50',
  contacted: 'bg-amber-50/30',
  quoted: 'bg-violet-50/30',
  closed: 'bg-emerald-50/30',
};

const SOURCES = ['whatsapp', 'outlook', 'phone', 'referral'];

function LeadCard({ lead, onStatusChange, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [webhookLoading, setWebhookLoading] = useState(false);
  const { addToast } = useToast();

  async function triggerWebhook(e) {
    e.stopPropagation();
    setWebhookLoading(true);
    try {
      await api.post('/webhooks/make', { leadId: lead.id, scenario: 'lead-status-change' });
      addToast(`Webhook triggered for ${lead.name}`, 'success');
    } catch (err) {
      addToast('Webhook failed', 'error');
    } finally {
      setWebhookLoading(false);
    }
  }

  return (
    <div className="card p-4 hover:shadow-md transition-shadow cursor-default">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-sm font-semibold text-gray-900">{lead.name}</p>
          <p className="text-xs text-gray-500">{lead.company}</p>
        </div>
        <Badge value={lead.source} />
      </div>
      {lead.email && <p className="text-xs text-gray-400 mb-1 truncate">{lead.email}</p>}
      {lead.phone && <p className="text-xs text-gray-400 mb-2">{lead.phone}</p>}
      <div className="flex items-center gap-1.5 flex-wrap mt-2">
        {STATUSES.filter(s => s !== lead.status).map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(lead.id, s)}
            className="text-xs px-2 py-0.5 rounded border border-gray-200 text-gray-500 hover:border-primary-300 hover:text-primary-600 transition-colors"
          >
            → {s}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
        <Link
          to="/inbox"
          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
        >
          <MessageSquare className="w-3 h-3" /> Message
        </Link>
        <button
          onClick={triggerWebhook}
          disabled={webhookLoading}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 font-medium ml-auto"
        >
          {webhookLoading ? <LoadingSpinner size="sm" /> : <Zap className="w-3 h-3" />}
          Make.com
        </button>
        <button
          onClick={() => onDelete(lead.id)}
          className="text-xs text-red-500 hover:text-red-700 font-medium"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function AddLeadModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', company: '', phone: '', email: '', status: 'new', source: 'whatsapp' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.company.trim()) e.company = 'Company is required';
    return e;
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const res = await api.post('/leads', form);
      onCreated(res.data);
      addToast('Lead added', 'success');
      onClose();
      setForm({ name: '', company: '', phone: '', email: '', status: 'new', source: 'whatsapp' });
      setErrors({});
    } catch (err) {
      addToast('Failed to add lead: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  const field = (label, key, type = 'text', required = false) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })); }}
        className={`input-field ${errors[key] ? 'border-red-400 focus:ring-red-400' : ''}`}
      />
      {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} title="Add New Lead">
      <form onSubmit={submit} className="p-6 space-y-4">
        {field('Full Name', 'name', 'text', true)}
        {field('Company', 'company', 'text', true)}
        {field('Phone', 'phone', 'tel')}
        {field('Email', 'email', 'email')}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input-field">
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
            <select value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))} className="input-field">
              {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <LoadingSpinner size="sm" /> : 'Add Lead'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function LeadsPage() {
  const [leads, setLeads] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addModal, setAddModal] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/leads')
      .then(r => setLeads(r.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(id, status) {
    try {
      const res = await api.put(`/leads/${id}`, { status });
      setLeads(prev => prev.map(l => l.id === id ? res.data : l));
      addToast(`Moved to ${status}`, 'success');
    } catch (err) {
      addToast('Update failed: ' + err.message, 'error');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this lead? This cannot be undone.')) return;
    try {
      await api.delete(`/leads/${id}`);
      setLeads(prev => prev.filter(l => l.id !== id));
      addToast('Lead deleted', 'success');
    } catch (err) {
      addToast('Delete failed: ' + err.message, 'error');
    }
  }

  if (loading) return <LoadingPage />;
  if (error) return (
    <div className="card card-body text-center py-12">
      <p className="text-red-600">{error}</p>
      <button className="btn-secondary mt-4" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  const columns = STATUSES.map(status => ({
    status,
    leads: leads.filter(l => l.status === status),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lead Pipeline</h1>
          <p className="text-sm text-gray-500 mt-0.5">{leads.length} total leads · Drag columns to update status</p>
        </div>
        <button onClick={() => setAddModal(true)} className="btn-primary gap-2">
          <Plus className="w-4 h-4" /> Add Lead
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {columns.map(({ status, leads: colLeads }) => (
          <div key={status} className={`rounded-xl border-t-4 bg-white border border-gray-200 shadow-sm ${STATUS_COLORS[status]}`}>
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold capitalize text-gray-800">{status}</span>
                <span className="inline-flex items-center justify-center w-5 h-5 bg-gray-100 rounded-full text-xs font-bold text-gray-600">
                  {colLeads.length}
                </span>
              </div>
            </div>
            <div className="p-3 space-y-3 min-h-[200px]">
              {colLeads.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Users className="w-6 h-6 text-gray-200 mb-2" />
                  <p className="text-xs text-gray-400">No leads</p>
                </div>
              ) : colLeads.map(lead => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <AddLeadModal
        open={addModal}
        onClose={() => setAddModal(false)}
        onCreated={lead => setLeads(prev => [lead, ...prev])}
      />
    </div>
  );
}
