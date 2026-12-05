import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminAnalytics } from '../../api/complaints';
import { Users, ShieldCheck, ShoppingBag, FileText, Star, AlertCircle, Package, TrendingUp, ArrowRight } from 'lucide-react';

const KPI = ({ icon, label, value, sub, accent }) => (
  <div className="bg-white border p-5 flex items-start gap-4" style={{ borderColor: 'var(--color-border)' }}>
    <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ background: accent + '15', color: accent }}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{value}</p>
      <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--color-stone)' }}>{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>{sub}</p>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminAnalytics().then((r) => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <div className="h-8 skeleton w-48 mb-8" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-24" />)}
      </div>
    </div>
  );

  const d = data || {};
  const kpis = [
    { icon: <Users size={18} />, label: 'Total Users', value: d.users?.total_users || 0, sub: `${d.users?.total_customers || 0} customers · ${d.users?.total_entrepreneurs || 0} entrepreneurs`, accent: '#2563eb' },
    { icon: <ShieldCheck size={18} />, label: 'Verified Entrepreneurs', value: d.entrepreneurs?.verified || 0, sub: `${d.entrepreneurs?.pending_verification || 0} pending approval`, accent: '#059669' },
    { icon: <ShoppingBag size={18} />, label: 'Total Orders', value: d.orders?.total_orders || 0, sub: `₹${parseFloat(d.orders?.total_revenue || 0).toLocaleString('en-IN')} revenue`, accent: '#d97706' },
    { icon: <FileText size={18} />, label: 'Service Requests', value: d.service_requests?.total_requests || 0, sub: `${d.service_requests?.conversion_rate || 0}% conversion`, accent: '#7c3aed' },
    { icon: <Star size={18} />, label: 'Avg Platform Rating', value: d.reviews?.platform_avg_rating || '—', sub: `${d.reviews?.total_reviews || 0} reviews`, accent: '#b45309' },
    { icon: <AlertCircle size={18} />, label: 'Open Complaints', value: d.complaints?.open_complaints || 0, sub: `${d.complaints?.total_complaints || 0} total`, accent: '#dc2626' },
    { icon: <Package size={18} />, label: 'Active Products', value: d.products?.active_products || 0, sub: `${d.products?.total_products || 0} total listed`, accent: '#0891b2' },
    { icon: <TrendingUp size={18} />, label: 'Avg Entrepreneur Earnings', value: `₹${parseFloat(d.avg_entrepreneur_earnings || 0).toLocaleString('en-IN')}`, sub: 'From completed orders', accent: '#059669' },
  ];

  const quickLinks = [
    { label: 'Pending Verifications', to: '/admin/entrepreneurs', badge: d.entrepreneurs?.pending_verification || 0, color: '#d97706' },
    { label: 'Manage Products', to: '/admin/products', badge: d.products?.active_products || 0, color: '#0891b2' },
    { label: 'Open Complaints', to: '/admin/complaints', badge: d.complaints?.open_complaints || 0, color: '#dc2626' },
    { label: 'Manage Users', to: '/admin/users', badge: d.users?.total_users || 0, color: '#2563eb' },
    { label: 'Monitor Orders', to: '/admin/orders', badge: d.orders?.pending_orders || 0, color: '#7c3aed' },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--color-muted)' }}>Overview</p>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Admin Dashboard</h1>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {kpis.map((k) => <KPI key={k.label} {...k} />)}
      </div>

      {/* Quick actions */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--color-muted)' }}>Quick Actions</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickLinks.map(({ label, to, badge, color }) => (
            <Link key={to} to={to}
              className="flex items-center justify-between bg-white border p-4 hover:shadow-sm transition-all"
              style={{ borderColor: 'var(--color-border)' }}>
              <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{label}</span>
              <div className="flex items-center gap-2">
                {badge > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 text-white" style={{ background: color }}>
                    {badge}
                  </span>
                )}
                <ArrowRight size={14} style={{ color: 'var(--color-muted)' }} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Conversion formula note */}
      <div className="bg-white border p-5 text-xs" style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}>
        <p className="font-semibold mb-1" style={{ color: 'var(--color-stone)' }}>KPI Formulas</p>
        <p><strong>Conversion Rate:</strong> completed_requests ÷ non-cancelled_requests × 100</p>
        <p className="mt-1"><strong>Avg Entrepreneur Earnings:</strong> Average of total_completed_orders per entrepreneur</p>
        <p className="mt-1"><strong>Active Users:</strong> Users with is_active = true</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
