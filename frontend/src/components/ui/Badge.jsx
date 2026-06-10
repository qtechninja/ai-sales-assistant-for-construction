const variants = {
  new: 'badge-primary',
  contacted: 'badge-warning',
  quoted: 'badge bg-violet-50 text-violet-700',
  closed: 'badge-success',
  whatsapp: 'badge bg-emerald-50 text-emerald-700',
  outlook: 'badge bg-blue-50 text-blue-700',
  inbound: 'badge bg-gray-100 text-gray-600',
  outbound: 'badge bg-primary-50 text-primary-700',
  quote: 'badge bg-amber-50 text-amber-700',
  'site-visit': 'badge bg-teal-50 text-teal-700',
  'follow-up': 'badge bg-orange-50 text-orange-700',
  scope: 'badge bg-indigo-50 text-indigo-700',
  'next-steps': 'badge bg-emerald-50 text-emerald-700',
  general: 'badge bg-gray-100 text-gray-600',
};

const labels = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  closed: 'Closed',
  whatsapp: 'WhatsApp',
  outlook: 'Outlook',
  inbound: 'Inbound',
  outbound: 'Outbound',
  'site-visit': 'Site Visit',
  'follow-up': 'Follow-up',
  'next-steps': 'Next Steps',
  general: 'General',
};

export default function Badge({ value, children }) {
  const cls = variants[value] || 'badge bg-gray-100 text-gray-600';
  return <span className={cls}>{children || labels[value] || value}</span>;
}
