import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCustomerOrders } from '../../api/orders';
import { getCustomerRequests } from '../../api/serviceRequests';
import { ShoppingBag, FileText, Star, ArrowRight, Search } from 'lucide-react';

const statusStyle = {
  placed:      { bg: '#fef3c7', text: '#92400e' },
  confirmed:   { bg: '#dbeafe', text: '#1e40af' },
  processing:  { bg: '#ede9fe', text: '#5b21b6' },
  completed:   { bg: '#d1fae5', text: '#065f46' },
  cancelled:   { bg: '#f3f4f6', text: '#6b7280' },
  pending:     { bg: '#fef3c7', text: '#92400e' },
  accepted:    { bg: '#dbeafe', text: '#1e40af' },
  in_progress: { bg: '#ede9fe', text: '#5b21b6' },
  rejected:    { bg: '#fee2e2', text: '#991b1b' },
};

const StatusPill = ({ status }) => {
  const s = statusStyle[status] || { bg: '#f3f4f6', text: '#6b7280' };
  return (
    <span className="text-xs px-2 py-0.5 font-medium capitalize" style={{ background: s.bg, color: s.text }}>
      {status?.replace('_', ' ')}
    </span>
  );
};

export { StatusPill };

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getCustomerOrders().then((r) => setOrders(r.data.data.slice(0, 4))),
      getCustomerRequests().then((r) => setRequests(r.data.data.slice(0, 4))),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--color-muted)' }}>Customer Dashboard</p>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>
          Welcome back, {user?.name?.split(' ')[0]} ✦
        </h1>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {[
          { icon: <Search size={18} />, label: 'Find Entrepreneurs', to: '/entrepreneurs', color: 'var(--color-amber)' },
          { icon: <ShoppingBag size={18} />, label: 'Browse Products', to: '/explore', color: '#7c3aed' },
          { icon: <Star size={18} />, label: 'My Reviews', to: '/customer/reviews', color: '#059669' },
        ].map((a) => (
          <Link key={a.to} to={a.to}
            className="flex items-center gap-3 bg-white border p-4 hover:shadow-sm transition-all"
            style={{ borderColor: 'var(--color-border)' }}>
            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0" style={{ background: a.color + '15', color: a.color }}>
              {a.icon}
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{a.label}</span>
          </Link>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="skeleton h-48" /><div className="skeleton h-48" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Recent Orders */}
          <div className="bg-white border" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <ShoppingBag size={15} style={{ color: 'var(--color-muted)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>Recent Orders</p>
              </div>
              <Link to="/customer/orders" className="text-xs flex items-center gap-1 hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
                View all <ArrowRight size={11} />
              </Link>
            </div>
            <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {orders.length === 0 ? (
                <div className="p-5 text-sm text-center" style={{ color: 'var(--color-muted)' }}>
                  No orders yet. <Link to="/explore" className="underline" style={{ color: 'var(--color-amber)' }}>Browse products</Link>
                </div>
              ) : orders.map((o) => (
                <div key={o.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{o.business_name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>₹{o.total_amount}</p>
                  </div>
                  <StatusPill status={o.status} />
                </div>
              ))}
            </div>
          </div>

          {/* Service Requests */}
          <div className="bg-white border" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <FileText size={15} style={{ color: 'var(--color-muted)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>Service Requests</p>
              </div>
              <Link to="/customer/requests" className="text-xs flex items-center gap-1 hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
                View all <ArrowRight size={11} />
              </Link>
            </div>
            <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {requests.length === 0 ? (
                <div className="p-5 text-sm text-center" style={{ color: 'var(--color-muted)' }}>
                  No requests yet. <Link to="/entrepreneurs" className="underline" style={{ color: 'var(--color-amber)' }}>Find a service</Link>
                </div>
              ) : requests.map((r) => (
                <div key={r.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{r.service_name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{r.business_name}</p>
                  </div>
                  <StatusPill status={r.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
