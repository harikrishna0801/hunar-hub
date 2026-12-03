import { useState, useEffect } from 'react';
import { getEntrepreneurOrders, updateOrderStatus } from '../../api/orders';
import { ShoppingBag, ChevronDown, ChevronUp, CheckCircle, Truck, X } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  placed: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-violet-50 text-violet-700 border-violet-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
};

const StatusBadge = ({ status }) => (
  <span className={`text-xs px-2.5 py-0.5 border capitalize ${STATUS_COLORS[status] || 'bg-stone-100 text-stone-500 border-stone-200'}`}>
    {status}
  </span>
);

const NEXT_STATUS = {
  placed: [
    { status: 'confirmed', label: 'Confirm Order', icon: CheckCircle, color: 'bg-blue-600 hover:bg-blue-700 text-white' },
    { status: 'cancelled', label: 'Cancel', icon: X, color: 'bg-red-600 hover:bg-red-700 text-white' },
  ],
  confirmed: [
    { status: 'processing', label: 'Start Processing', icon: Truck, color: 'bg-violet-600 hover:bg-violet-700 text-white' },
  ],
  processing: [
    { status: 'completed', label: 'Mark Completed', icon: CheckCircle, color: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
  ],
};

const FILTERS = ['all', 'placed', 'confirmed', 'processing', 'completed', 'cancelled'];

const EntrepreneurOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetchOrders = () => {
    setLoading(true);
    const params = filter !== 'all' ? { status: filter } : {};
    getEntrepreneurOrders(params)
      .then((r) => setOrders(r.data.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleStatusUpdate = async (orderId, status) => {
    setUpdating(orderId + status);
    try {
      await updateOrderStatus(orderId, status);
      toast.success(`Order ${status}`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Orders</h1>

      <div className="flex flex-wrap gap-1 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`px-3 py-2 text-xs border capitalize transition-colors ${
              filter === f ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-stone-100 animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
          <p>No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-stone-200">
              <div className="p-5 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-stone-800 text-sm">{order.customer_name}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {order.customer_phone && <span>{order.customer_phone} · </span>}
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="text-sm font-bold text-amber-700 mt-1">₹{order.total_amount}</p>
                </div>
                <button
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  aria-expanded={expanded === order.id}
                  aria-label={expanded === order.id ? 'Collapse order details' : 'Expand order details'}
                  className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  {expanded === order.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {expanded === order.id && (
                <div className="border-t border-stone-100 px-5 pb-5 pt-4 space-y-4">
                  <div>
                    <p className="text-xs font-medium text-stone-500 mb-2">ORDER ITEMS</p>
                    <div className="space-y-1.5">
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-stone-700">{item.name} <span className="text-stone-400">× {item.quantity}</span></span>
                          <span className="text-stone-600">₹{(item.unit_price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.notes && (
                    <p className="text-xs text-stone-500 bg-stone-50 border border-stone-200 p-2">Note: {order.notes}</p>
                  )}

                  {NEXT_STATUS[order.status] && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {NEXT_STATUS[order.status].map(({ status, label, icon: Icon, color }) => (
                        <button
                          key={status}
                          disabled={updating === order.id + status}
                          onClick={() => handleStatusUpdate(order.id, status)}
                          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${color}`}
                        >
                          <Icon size={15} aria-hidden="true" />
                          {updating === order.id + status ? 'Updating…' : label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EntrepreneurOrders;
