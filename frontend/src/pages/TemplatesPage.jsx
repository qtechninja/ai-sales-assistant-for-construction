import { useState, useEffect } from 'react';
import { FileText, Plus, Pencil, Trash2, Copy, Check } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';

const CATEGORIES = ['quote', 'site-visit', 'follow-up', 'scope', 'next-steps', 'general'];

function TemplateFormModal({ open, onClose, initial, onSaved }) {
  const isEdit = !!initial;
  const [form, setForm] = useState({ name: '', category: 'general', content: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (open) {
      setForm(initial ? { name: initial.name, category: initial.category, content: initial.content } : { name: '', category: 'general', content: '' });
      setErrors({});
    }
  }, [open, initial]);

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.content.trim()) e.content = 'Content is required';
    return e;
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const res = isEdit
        ? await api.put(`/templates/${initial.id}`, form)
        : await api.post('/templates', form);
      onSaved(res.data, isEdit);
      addToast(isEdit ? 'Template updated' : 'Template created', 'success');
      onClose();
    } catch (err) {
      addToast('Save failed: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit Template' : 'New Template'} size="lg">
      <form onSubmit={submit} className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Template Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={form.name}
            onChange={e => { setForm(p => ({ ...p, name: e.target.value })); setErrors(p => ({ ...p, name: '' })); }}
            className={`input-field ${errors.name ? 'border-red-400' : ''}`}
            placeholder="e.g. Quote Follow-Up"
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={form.category}
            onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
            className="input-field"
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content <span className="text-red-500">*</span></label>
          <textarea
            value={form.content}
            onChange={e => { setForm(p => ({ ...p, content: e.target.value })); setErrors(p => ({ ...p, content: '' })); }}
            rows={10}
            className={`input-field resize-none font-mono text-xs leading-relaxed ${errors.content ? 'border-red-400' : ''}`}
            placeholder="Use [Name], [Company], [Project] as placeholders…"
          />
          {errors.content && <p className="text-xs text-red-500 mt-1">{errors.content}</p>}
          <p className="text-xs text-gray-400 mt-1">Use [Name], [Company], [Project] as merge fields — they're auto-replaced when inserting into a message.</p>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <LoadingSpinner size="sm" /> : isEdit ? 'Save Changes' : 'Create Template'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button onClick={copy} className="p-1.5 text-gray-400 hover:text-gray-600 rounded transition-colors" title="Copy content">
      {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formModal, setFormModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterCat, setFilterCat] = useState('all');
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/templates')
      .then(r => setTemplates(r.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleSaved(tmpl, isEdit) {
    if (isEdit) {
      setTemplates(prev => prev.map(t => t.id === tmpl.id ? tmpl : t));
    } else {
      setTemplates(prev => [tmpl, ...prev]);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this template?')) return;
    try {
      await api.delete(`/templates/${id}`);
      setTemplates(prev => prev.filter(t => t.id !== id));
      addToast('Template deleted', 'success');
    } catch (err) {
      addToast('Delete failed: ' + err.message, 'error');
    }
  }

  function openEdit(tmpl) {
    setEditing(tmpl);
    setFormModal(true);
  }

  function openNew() {
    setEditing(null);
    setFormModal(true);
  }

  if (loading) return <LoadingPage />;
  if (error) return (
    <div className="card card-body text-center py-12">
      <p className="text-red-600">{error}</p>
      <button className="btn-secondary mt-4" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  const filtered = templates.filter(t => filterCat === 'all' || t.category === filterCat);
  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = filtered.filter(t => t.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Response Templates</h1>
          <p className="text-sm text-gray-500 mt-0.5">Construction-specific snippets for faster replies</p>
        </div>
        <button onClick={openNew} className="btn-primary gap-2">
          <Plus className="w-4 h-4" /> New Template
        </button>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterCat('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === 'all' ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
          All ({templates.length})
        </button>
        {CATEGORIES.map(cat => {
          const count = templates.filter(t => t.category === cat).length;
          if (!count) return null;
          return (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === cat ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {cat.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card card-body">
          <EmptyState
            icon={FileText}
            title="No templates yet"
            description="Create construction-specific reply templates to speed up your sales process"
            action={<button onClick={openNew} className="btn-primary">Create First Template</button>}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat}>
              <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Badge value={cat} />
                <span>{cat.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                <span className="text-gray-400 font-normal">({items.length})</span>
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {items.map(tmpl => (
                  <div key={tmpl.id} className="card hover:shadow-md transition-shadow">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-900">{tmpl.name}</h3>
                      <div className="flex items-center gap-1">
                        <CopyButton text={tmpl.content} />
                        <button
                          onClick={() => openEdit(tmpl)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 rounded transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tmpl.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="px-5 py-4">
                      <pre className="text-xs text-gray-600 whitespace-pre-wrap font-sans leading-relaxed line-clamp-6">
                        {tmpl.content}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <TemplateFormModal
        open={formModal}
        onClose={() => setFormModal(false)}
        initial={editing}
        onSaved={handleSaved}
      />
    </div>
  );
}
