import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getEarnings, getEntrepreneurOrders } from '../../api/orders';
import { getEntrepreneurRequests } from '../../api/serviceRequests';
import { ShoppingBag, Wrench, FileText, IndianRupee, ArrowRight, CheckCircle, Clock, Package, User } from 'lucide-react';
import { StatusPill } from '../customer/CustomerDashboard';

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="bg-white border p-5 flex items-start gap-4" style={{ borderColor: 'var(--color-border)' }}>
    <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ background: color + '15', color }}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{value}</p>
      <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--color-stone)' }}>{label}</p>
      {sub && <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{sub}</p>}
    </div>
  </div>
);

const EntrepreneurDashboard = () => {
  const { user } = useAuth();
  const [earnings, setEarnings] = useState({});
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getEarnings().then((r) => setEarnings(r.data.data)),
      getEntrepreneurRequests({ status: 'pending' }).then((r) => setRequests(r.data.data.slice(0, 5))),
      getEntrepreneurOrders().then((r) => setOrders(r.data.data.slice(0, 4))),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <div className="skeleton h-8 w-56 mb-8" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24" />)}
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--color-muted)' }}>Entrepreneur Dashboard</p>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Welcome, {user?.name?.split(' ')[0]}</h1>
          {!user?.is_verified && (
            <span className="text-xs px-3 py-1 border" style={{ borderColor: '#d97706', color: '#92400e', background: '#fef3c7' }}>
              ⏳ Awaiting verification
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <StatCard icon={<IndianRupee size={18} />} label="Product Revenue" value={`₹${parseFloat(earnings.product_revenue || 0).toLocaleString('en-IN')}`} sub="From completed orders" color="#b45309" />
        <StatCard icon={<ShoppingBag size={18} />} label="Total Orders" value={earnings.total_orders || 0} sub={`${earnings.pending_orders || 0} pending`} color="#2563eb" />
        <StatCard icon={<CheckCircle size={18} />} label="Completed" value={earnings.completed_orders || 0} sub="Orders done" color="#059669" />
        <StatCard icon={<FileText size={18} />} label="Active Services" value={earnings.active_services || 0} sub={`${earnings.completed_services || 0} completed`} color="#7c3aed" />
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {[
          { icon: <Wrench size={16} />, label: 'Manage Services', to: '/entrepreneur/services', color: '#7c3aed' },
          { icon: <Package size={16} />, label: 'Manage Products', to: '/entrepreneur/products', color: '#0891b2' },
          { icon: <User size={16} />, label: 'Edit Profile', to: '/entrepreneur/profile', color: '#b45309' },
        ].map((a) => (
          <Link key={a.to} to={a.to}
            className="flex items-center gap-3 bg-white border p-4 hover:shadow-sm transition-all"
            style={{ borderColor: 'var(--color-border)' }}>
            <div className="w-8 h-8 flex items-center justify-center" style={{ background: a.color + '15', color: a.color }}>
              {a.icon}
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{a.label}</span>
            <ArrowRight size={13} className="ml-auto" style={{ color: 'var(--color-muted)' }} />
          </Link>
        ))}
      </div>

      {/* Pending requests */}
      <div className="bg-white border" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-2">
            <Clock size={15} style={{ color: 'var(--color-muted)' }} />
            <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>Pending Requests</p>
          </div>
          <Link to="/entrepreneur/requests" className="text-xs flex items-center gap-1 hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
            View all <ArrowRight size={11} />
          </Link>
        </div>
        {requests.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: 'var(--color-muted)' }}>No pending requests</p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {requests.map((r) => (
              <div key={r.id} className="px-5 py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{r.service_name}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
                    {r.customer_name} · {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={r.status} />
                  <Link to="/entrepreneur/requests" className="text-xs hover:opacity-70" style={{ color: 'var(--color-amber)' }}>Respond</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border mt-6" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-2">
            <ShoppingBag size={15} style={{ color: 'var(--color-muted)' }} />
            <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>Recent Orders</p>
          </div>
          <Link to="/entrepreneur/orders" className="text-xs flex items-center gap-1 hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
            View all <ArrowRight size={11} />
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: 'var(--color-muted)' }}>No orders yet</p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {orders.map((order) => (
              <div key={order.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--color-ink)' }}>{order.customer_name}</p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-muted)' }}>
                    {order.items?.map((item) => `${item.name} × ${item.quantity}`).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>₹{order.total_amount}</span>
                  <StatusPill status={order.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EntrepreneurDashboard;
