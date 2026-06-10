import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, MessageSquare, TrendingUp, Zap, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingPage } from '../components/ui/Loading';
import Badge from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card card-body">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <div className={`flex items-center justify-center w-9 h-9 rounded-lg ${color}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [leads, setLeads] = useState(null);
  const [messages, setMessages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [webhookLoading, setWebhookLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    Promise.all([api.get('/leads'), api.get('/messages')])
      .then(([l, m]) => { setLeads(l.data); setMessages(m.data); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function triggerWebhook() {
    setWebhookLoading(true);
    try {
      await api.post('/webhooks/make', { scenario: 'dashboard-demo' });
      addToast('Make.com webhook triggered successfully!', 'success');
    } catch (err) {
      addToast('Webhook trigger failed: ' + err.message, 'error');
    } finally {
      setWebhookLoading(false);
    }
  }

  if (loading) return <LoadingPage />;
  if (error) return (
    <div className="card card-body text-center py-12">
      <p className="text-red-600 font-medium">{error}</p>
      <button className="btn-secondary mt-4" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  const statusCounts = { new: 0, contacted: 0, quoted: 0, closed: 0 };
  leads.forEach(l => { if (statusCounts[l.status] !== undefined) statusCounts[l.status]++; });

  const inbound = messages.filter(m => m.direction === 'inbound');
  const recent = leads.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">AI-powered construction sales overview</p>
        </div>
        <button
          onClick={triggerWebhook}
          disabled={webhookLoading}
          className="btn-primary gap-2"
        >
          <Zap className="w-4 h-4" />
          {webhookLoading ? 'Triggering…' : 'Trigger Make.com'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Leads" value={leads.length} sub={`${statusCounts.new} new this week`} color="bg-primary-600" />
        <StatCard icon={MessageSquare} label="Messages" value={messages.length} sub={`${inbound.length} inbound`} color="bg-violet-600" />
        <StatCard icon={TrendingUp} label="Quoted" value={statusCounts.quoted} sub="Awaiting decision" color="bg-amber-500" />
        <StatCard icon={CheckCircle} label="Closed" value={statusCounts.closed} sub="Deals won" color="bg-emerald-600" />
      </div>

      {/* Pipeline + Recent leads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline */}
        <div className="card card-body">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Pipeline Overview</h2>
          <div className="space-y-3">
            {[
              { status: 'new', color: 'bg-primary-500' },
              { status: 'contacted', color: 'bg-amber-400' },
              { status: 'quoted', color: 'bg-violet-500' },
              { status: 'closed', color: 'bg-emerald-500' },
            ].map(({ status, color }) => {
              const count = statusCounts[status];
              const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium capitalize text-gray-700">{status}</span>
                    <span className="text-gray-500">{count} leads</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <Link to="/leads" className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 mt-4">
            View pipeline <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Recent leads */}
        <div className="card lg:col-span-2">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Recent Leads</h2>
            <Link to="/leads" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recent.map(lead => (
              <div key={lead.id} className="px-6 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                  <p className="text-xs text-gray-500">{lead.company}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge value={lead.source} />
                  <Badge value={lead.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Make.com info */}
      <div className="card card-body bg-gradient-to-r from-primary-50 to-violet-50 border-primary-100">
        <div className="flex items-start gap-4">
          <div className="flex items-center justify-center w-10 h-10 bg-primary-600 rounded-xl flex-shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Make.com Automation Ready</h3>
            <p className="text-sm text-gray-600 mt-0.5">
              Click "Trigger Make.com" to fire a real webhook and demonstrate end-to-end automation.
              Set <code className="bg-white px-1 rounded text-xs">MAKE_WEBHOOK_URL</code> in backend <code className="bg-white px-1 rounded text-xs">.env</code> to connect your live scenario.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
